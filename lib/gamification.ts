import { MasteryBand, Prisma, type PrismaClient } from "@prisma/client";
import {
  buildSimplerExplanation,
  ensureAdaptiveChallenge,
  getDifficultyTier,
  upsertTopicMastery,
} from "@/lib/adaptive-learning";

export const GAMIFICATION = {
  maxEnergy: 10,
  energyRechargeMinutes: 45,
  wrongAnswerEnergyLoss: 2,
  reviewEnergyRecovery: 2,
  weeklyGoalXP: 220,
} as const;

const LEVEL_TITLES = [
  { minXP: 0, title: "Novato" },
  { minXP: 180, title: "Explorador" },
  { minXP: 420, title: "Mestre" },
  { minXP: 840, title: "Guardião" },
  { minXP: 1320, title: "Cientista Supremo" },
] as const;

export const ACHIEVEMENT_CODES = {
  FIRST_MISSION: "FIRST_MISSION",
  FIVE_CORRECT_STREAK: "FIVE_CORRECT_STREAK",
  FRACTION_MASTER: "FRACTION_MASTER",
  DAILY_PARTICIPATION: "DAILY_PARTICIPATION",
} as const;

type DbClient = PrismaClient | Prisma.TransactionClient;

type StudentEnergySnapshot = {
  energy: number;
  energyUpdatedAt: Date;
};

function isSameDay(a: Date, b: Date) {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isYesterday(reference: Date, previous: Date) {
  const normalizedReference = Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate(),
  );
  const normalizedPrevious = Date.UTC(
    previous.getUTCFullYear(),
    previous.getUTCMonth(),
    previous.getUTCDate(),
  );

  return normalizedReference - normalizedPrevious === 24 * 60 * 60 * 1000;
}

export function getLevelMeta(totalXP: number) {
  const level = Math.max(1, Math.floor(totalXP / 60) + 1);
  const title =
    [...LEVEL_TITLES].reverse().find((tier) => totalXP >= tier.minXP)?.title ?? LEVEL_TITLES[0].title;
  const currentTierIndex = LEVEL_TITLES.findLastIndex((tier) => totalXP >= tier.minXP);
  const currentTier = LEVEL_TITLES[currentTierIndex] ?? LEVEL_TITLES[0];
  const nextTier = LEVEL_TITLES[currentTierIndex + 1] ?? null;
  const progressPercent = nextTier
    ? Math.round(((totalXP - currentTier.minXP) / (nextTier.minXP - currentTier.minXP)) * 100)
    : 100;

  return {
    level,
    title,
    progressPercent: Math.max(0, Math.min(progressPercent, 100)),
    nextTitle: nextTier?.title ?? null,
  };
}

export function getEffectiveEnergy(snapshot: StudentEnergySnapshot, now = new Date()) {
  if (snapshot.energy >= GAMIFICATION.maxEnergy) {
    return {
      energy: GAMIFICATION.maxEnergy,
      energyUpdatedAt: snapshot.energyUpdatedAt,
      recovered: 0,
    };
  }

  const elapsedMinutes = Math.floor((now.getTime() - snapshot.energyUpdatedAt.getTime()) / 60000);
  const recovered = Math.max(0, Math.floor(elapsedMinutes / GAMIFICATION.energyRechargeMinutes));

  if (!recovered) {
    return {
      energy: snapshot.energy,
      energyUpdatedAt: snapshot.energyUpdatedAt,
      recovered: 0,
    };
  }

  const nextEnergy = Math.min(GAMIFICATION.maxEnergy, snapshot.energy + recovered);
  const appliedRecoveries = nextEnergy - snapshot.energy;
  const nextUpdatedAt = new Date(
    snapshot.energyUpdatedAt.getTime() + appliedRecoveries * GAMIFICATION.energyRechargeMinutes * 60000,
  );

  return {
    energy: nextEnergy,
    energyUpdatedAt: nextEnergy >= GAMIFICATION.maxEnergy ? now : nextUpdatedAt,
    recovered: appliedRecoveries,
  };
}

export async function syncStudentEnergy(client: DbClient, studentId: string) {
  const student = await client.studentProfile.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      energy: true,
      energyUpdatedAt: true,
    },
  });

  if (!student) {
    throw new Error("Student not found.");
  }

  const next = getEffectiveEnergy(student);

  if (next.recovered === 0) {
    return student;
  }

  return client.studentProfile.update({
    where: { id: studentId },
    data: {
      energy: next.energy,
      energyUpdatedAt: next.energyUpdatedAt,
    },
  });
}

function getDailyStreakReward(streakDays: number) {
  return {
    xp: 18 + Math.min(18, streakDays * 3),
    coins: 6 + Math.min(10, streakDays),
  };
}

function getPhaseCompletionReward(orderIndex: number) {
  return {
    xp: 8 + orderIndex * 4,
    coins: 3 + orderIndex * 2,
  };
}

function getMissionCompletionReward(missionXPReward: number) {
  return {
    xp: Math.max(30, Math.round(missionXPReward * 0.65)),
    coins: 24,
  };
}

async function logXp(
  client: DbClient,
  params: {
    userId: string;
    studentProfileId: string;
    amount: number;
    sourceType: "CHALLENGE" | "MISSION" | "BONUS" | "STREAK";
    sourceLabel: string;
  },
) {
  if (params.amount <= 0) {
    return;
  }

  await client.xPTransaction.create({
    data: params,
  });
}

async function ensureInventoryReward(
  client: DbClient,
  studentProfileId: string,
  rewardCatalogId: string,
) {
  const reward = await client.rewardCatalog.findUnique({
    where: { id: rewardCatalogId },
  });

  if (!reward) {
    return null;
  }

  return client.inventoryItem.upsert({
    where: {
      studentProfileId_slug: {
        studentProfileId,
        slug: reward.slug,
      },
    },
    update: {
      rewardCatalogId: reward.id,
      type: reward.type,
      rarity: reward.rarity,
      name: reward.name,
      description: reward.description,
      color: reward.color,
    },
    create: {
      studentProfileId,
      rewardCatalogId: reward.id,
      type: reward.type,
      rarity: reward.rarity,
      name: reward.name,
      slug: reward.slug,
      description: reward.description,
      color: reward.color,
    },
  });
}

async function grantAchievement(
  client: DbClient,
  studentProfileId: string,
  code: string,
) {
  const definition = await client.achievementDefinition.findUnique({
    where: { code },
  });

  if (!definition) {
    return null;
  }

  const existing = await client.studentAchievement.findUnique({
    where: {
      studentProfileId_achievementDefinitionId: {
        studentProfileId,
        achievementDefinitionId: definition.id,
      },
    },
  });

  if (existing) {
    return null;
  }

  await client.studentAchievement.create({
    data: {
      studentProfileId,
      achievementDefinitionId: definition.id,
    },
  });

  if (definition.rewardCatalogId) {
    await ensureInventoryReward(client, studentProfileId, definition.rewardCatalogId);
  }

  return {
    code: definition.code,
    name: definition.name,
    description: definition.description,
  };
}

export async function unlockRewardWithCoins(
  client: DbClient,
  params: {
    studentProfileId: string;
    rewardCatalogId: string;
  },
) {
  const [student, reward] = await Promise.all([
    client.studentProfile.findUnique({
      where: { id: params.studentProfileId },
    }),
    client.rewardCatalog.findUnique({
      where: { id: params.rewardCatalogId },
    }),
  ]);

  if (!student || !reward || !reward.purchasable) {
    throw new Error("Reward unavailable.");
  }

  const alreadyOwned = await client.inventoryItem.findUnique({
    where: {
      studentProfileId_slug: {
        studentProfileId: params.studentProfileId,
        slug: reward.slug,
      },
    },
  });

  if (alreadyOwned) {
    return { alreadyOwned: true };
  }

  if (student.coins < reward.coinCost) {
    throw new Error("Not enough coins.");
  }

  await client.studentProfile.update({
    where: { id: student.id },
    data: {
      coins: { decrement: reward.coinCost },
    },
  });

  const item = await ensureInventoryReward(client, student.id, reward.id);

  return {
    alreadyOwned: false,
    item,
    remainingCoins: student.coins - reward.coinCost,
  };
}

export async function processChallengeSubmission(
  client: DbClient,
  params: {
    userId: string;
    studentProfileId: string;
    challengeId: string;
    answer: string;
    responseTimeMs?: number;
  },
) {
  const studentAfterRecovery = await syncStudentEnergy(client, params.studentProfileId);

  if (studentAfterRecovery.energy <= 0) {
    throw new Error("No energy available.");
  }

  const student = await client.studentProfile.findUnique({
    where: { id: params.studentProfileId },
  });

  if (!student) {
    throw new Error("Student not found.");
  }

  const challenge = await client.challenge.findFirst({
    where: {
      id: params.challengeId,
      mission: {
        classroomId: student.classroomId,
        status: "PUBLISHED",
      },
    },
    include: {
      mission: {
        include: {
          challenges: {
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
  });

  if (!challenge) {
    throw new Error("Challenge not found.");
  }

  const previousAttempts = await client.challengeAttempt.findMany({
    where: {
      studentProfileId: params.studentProfileId,
      challengeId: params.challengeId,
    },
    orderBy: { attemptNumber: "desc" },
  });
  const existingAttempt = previousAttempts[0];

  if (existingAttempt) {
    return {
      alreadyAnswered: true,
      isCorrect: existingAttempt.isCorrect,
      xpEarned: existingAttempt.xpEarned,
      coinsEarned: existingAttempt.coinsEarned,
      energy: student.energy,
      explanation: challenge.explanation,
      encouragement: existingAttempt.isCorrect
        ? "Resposta já registrada. Você consolidou esse checkpoint."
        : "Você já passou por esse checkpoint. Revise a explicação e siga no ritmo.",
      nextChallengeId:
        challenge.mission.challenges.find((item) => item.orderIndex === challenge.orderIndex + 1)?.id ?? null,
      badgesUnlocked: [],
      level: getLevelMeta(student.totalXP),
      breakdown: [],
      canReview: !existingAttempt.isCorrect && !existingAttempt.reviewCompletedAt,
      adaptation: null,
    };
  }

  const isCorrect = params.answer === challenge.correctAnswer;
  const baseChallengeXP = isCorrect ? challenge.xpReward : 0;
  const isBaseChallenge = challenge.adaptiveKind === "BASE";
  const phaseReward = isCorrect && isBaseChallenge ? getPhaseCompletionReward(challenge.orderIndex) : { xp: 0, coins: 0 };
  const energyLoss = isCorrect ? 0 : GAMIFICATION.wrongAnswerEnergyLoss;
  const topicMastery = await upsertTopicMastery(client, {
    studentProfileId: student.id,
    subject: challenge.mission.subject,
    topic: challenge.topic,
    isCorrect,
    responseTimeMs: params.responseTimeMs,
  });
  const masteryBand = topicMastery.masteryBand;
  const difficultyTier = getDifficultyTier({
    subject: topicMastery.subject,
    topic: topicMastery.topic,
    attemptsCount: topicMastery.attemptsCount,
    correctCount: topicMastery.correctCount,
    currentCorrectStreak: topicMastery.currentCorrectStreak,
    wrongStreak: topicMastery.wrongStreak,
    bestCorrectStreak: topicMastery.bestCorrectStreak,
    averageResponseMs: topicMastery.averageResponseMs,
  });
  const masteryBonus =
    isCorrect && masteryBand === MasteryBand.ADVANCED
      ? { xp: 12, coins: 4 }
      : { xp: 0, coins: 0 };

  await client.challengeAttempt.create({
    data: {
      studentProfileId: params.studentProfileId,
      challengeId: challenge.id,
      missionId: challenge.missionId,
      attemptNumber: previousAttempts.length + 1,
      selectedAnswer: params.answer,
      isCorrect,
      xpEarned: baseChallengeXP + phaseReward.xp + masteryBonus.xp,
      coinsEarned: isCorrect ? challenge.rewardCoins + phaseReward.coins + masteryBonus.coins : 0,
      responseTimeMs: params.responseTimeMs,
      errorStreakAtTime: topicMastery.wrongStreak,
      adaptationSnapshot: JSON.stringify({
        masteryBand,
        difficultyTier,
      }),
    },
  });

  const completedCount = await client.challengeAttempt.count({
    where: {
      studentProfileId: params.studentProfileId,
      missionId: challenge.missionId,
      challenge: {
        adaptiveKind: "BASE",
      },
    },
  });
  const baseMissionChallengeCount =
    challenge.mission.challenges.filter((item) => item.adaptiveKind === "BASE").length ||
    challenge.mission.challenges.length;
  const missionCompleted = completedCount >= baseMissionChallengeCount;
  const missionReward =
    missionCompleted && isCorrect && isBaseChallenge ? getMissionCompletionReward(challenge.mission.xpReward) : { xp: 0, coins: 0 };

  const now = new Date();
  const alreadyActiveToday = student.lastDailyActiveAt ? isSameDay(student.lastDailyActiveAt, now) : false;
  const nextStreakDays = !student.lastDailyActiveAt
    ? 1
    : alreadyActiveToday
      ? student.streakDays
      : isYesterday(now, student.lastDailyActiveAt)
        ? student.streakDays + 1
        : 1;
  const streakReward = !alreadyActiveToday ? getDailyStreakReward(nextStreakDays) : { xp: 0, coins: 0 };
  const nextCorrectStreak = isCorrect ? student.currentCorrectStreak + 1 : 0;

  const totalXPGain =
    baseChallengeXP + phaseReward.xp + missionReward.xp + streakReward.xp + masteryBonus.xp;
  const totalCoinGain =
    (isCorrect ? challenge.rewardCoins : 0) +
    phaseReward.coins +
    missionReward.coins +
    streakReward.coins +
    masteryBonus.coins;
  const nextTotalXP = student.totalXP + totalXPGain;
  const nextLevel = getLevelMeta(nextTotalXP);

  const updatedStudent = await client.studentProfile.update({
    where: { id: student.id },
    data: {
      totalXP: { increment: totalXPGain },
      coins: { increment: totalCoinGain },
      energy: Math.max(0, student.energy - energyLoss),
      energyUpdatedAt: energyLoss > 0 ? now : student.energyUpdatedAt,
      streakDays: nextStreakDays,
      currentCorrectStreak: nextCorrectStreak,
      lastDailyActiveAt: now,
      level: nextLevel.level,
    },
  });

  const progressPercent = Math.min(
    100,
    Math.round((completedCount / baseMissionChallengeCount) * 100),
  );

  await client.studentMissionProgress.upsert({
    where: {
      studentProfileId_missionId: {
        studentProfileId: student.id,
        missionId: challenge.missionId,
      },
    },
    update: {
      progressPercent,
      currentStage: Math.min(baseMissionChallengeCount, completedCount + 1),
      lastCheckpoint: `checkpoint-${challenge.orderIndex}`,
      completedAt: missionCompleted ? now : null,
    },
    create: {
      studentProfileId: student.id,
      missionId: challenge.missionId,
      progressPercent,
      currentStage: Math.min(baseMissionChallengeCount, completedCount + 1),
      lastCheckpoint: `checkpoint-${challenge.orderIndex}`,
      completedAt: missionCompleted ? now : null,
    },
  });

  await logXp(client, {
    userId: params.userId,
    studentProfileId: student.id,
    amount: baseChallengeXP,
    sourceType: "CHALLENGE",
    sourceLabel: challenge.title,
  });

  await logXp(client, {
    userId: params.userId,
    studentProfileId: student.id,
    amount: phaseReward.xp,
    sourceType: "BONUS",
    sourceLabel: `Fase concluída • ${challenge.title}`,
  });

  await logXp(client, {
    userId: params.userId,
    studentProfileId: student.id,
    amount: missionReward.xp,
    sourceType: "MISSION",
    sourceLabel: challenge.mission.title,
  });

  await logXp(client, {
    userId: params.userId,
    studentProfileId: student.id,
    amount: masteryBonus.xp,
    sourceType: "BONUS",
    sourceLabel: `Domínio do tema • ${challenge.topic}`,
  });

  await logXp(client, {
    userId: params.userId,
    studentProfileId: student.id,
    amount: streakReward.xp,
    sourceType: "STREAK",
    sourceLabel: `Sequência diária • ${nextStreakDays}d`,
  });

  const badgesUnlocked = [];
  const adaptiveChallenge = await ensureAdaptiveChallenge(client, {
    missionId: challenge.missionId,
    challenge: {
      id: challenge.id,
      title: challenge.title,
      topic: challenge.topic,
      promptLite: challenge.promptLite,
      explanationLite: challenge.explanationLite,
      options: challenge.options,
      correctAnswer: challenge.correctAnswer,
      orderIndex: challenge.orderIndex,
    },
    masteryBand,
  });

  if (missionCompleted) {
    const badge = await grantAchievement(client, student.id, ACHIEVEMENT_CODES.FIRST_MISSION);
    if (badge) {
      badgesUnlocked.push(badge);
    }
  }

  if (nextCorrectStreak >= 5) {
    const badge = await grantAchievement(client, student.id, ACHIEVEMENT_CODES.FIVE_CORRECT_STREAK);
    if (badge) {
      badgesUnlocked.push(badge);
    }
  }

  if (missionCompleted && challenge.mission.slug === "operacao-fracao-turbo") {
    const badge = await grantAchievement(client, student.id, ACHIEVEMENT_CODES.FRACTION_MASTER);
    if (badge) {
      badgesUnlocked.push(badge);
    }
  }

  if (nextStreakDays >= 3) {
    const badge = await grantAchievement(client, student.id, ACHIEVEMENT_CODES.DAILY_PARTICIPATION);
    if (badge) {
      badgesUnlocked.push(badge);
    }
  }

  return {
    alreadyAnswered: false,
    isCorrect,
    xpEarned: totalXPGain,
    coinsEarned: totalCoinGain,
    totalXP: updatedStudent.totalXP,
    totalCoins: updatedStudent.coins,
    energy: updatedStudent.energy,
    progressPercent,
    explanation:
      masteryBand === MasteryBand.RISK
        ? buildSimplerExplanation(challenge.explanationLite ?? challenge.explanation, challenge.topic)
        : challenge.explanation,
    encouragement: isCorrect
      ? "Acerto limpo. Você abriu mais espaço no mapa."
      : "Tudo certo. Errar aqui faz parte do treino, e a revisão vai devolver fôlego para a próxima tentativa.",
    nextChallengeId:
      challenge.mission.challenges.find((item) => item.orderIndex === challenge.orderIndex + 1)?.id ?? null,
    badgesUnlocked,
    level: nextLevel,
    breakdown: [
      { label: "Acerto do desafio", xp: baseChallengeXP, coins: isCorrect ? challenge.rewardCoins : 0 },
      { label: "Fase concluída", xp: phaseReward.xp, coins: phaseReward.coins },
      { label: "Missão concluída", xp: missionReward.xp, coins: missionReward.coins },
      { label: "Sequência diária", xp: streakReward.xp, coins: streakReward.coins },
      { label: "Domínio do tema", xp: masteryBonus.xp, coins: masteryBonus.coins },
    ].filter((item) => item.xp > 0 || item.coins > 0),
    canReview: !isCorrect,
    adaptation: {
      masteryBand,
      difficultyTier,
      accuracyRate: topicMastery.attemptsCount
        ? Math.round((topicMastery.correctCount / topicMastery.attemptsCount) * 100)
        : 0,
      averageResponseMs: topicMastery.averageResponseMs,
      wrongStreak: topicMastery.wrongStreak,
      adaptiveChallenge: adaptiveChallenge
        ? {
            id: adaptiveChallenge.id,
            title: adaptiveChallenge.title,
            kind: adaptiveChallenge.adaptiveKind,
          }
        : null,
    },
  };
}

export async function completeReviewRecovery(
  client: DbClient,
  params: {
    studentProfileId: string;
    challengeId: string;
  },
) {
  const student = await syncStudentEnergy(client, params.studentProfileId);
  const attempt = await client.challengeAttempt.findFirst({
    where: {
      studentProfileId: params.studentProfileId,
      challengeId: params.challengeId,
    },
    orderBy: { attemptNumber: "desc" },
  });

  if (!attempt || attempt.isCorrect) {
    throw new Error("Review unavailable.");
  }

  if (attempt.reviewCompletedAt) {
    return {
      energy: student.energy,
      recovered: 0,
      alreadyReviewed: true,
    };
  }

  const recoverable = Math.min(GAMIFICATION.reviewEnergyRecovery, GAMIFICATION.maxEnergy - student.energy);
  const now = new Date();

  const updatedStudent = await client.studentProfile.update({
    where: { id: params.studentProfileId },
    data: {
      energy: { increment: recoverable },
      energyUpdatedAt: recoverable > 0 ? now : student.energyUpdatedAt,
    },
  });

  await client.challengeAttempt.update({
    where: { id: attempt.id },
    data: {
      reviewCompletedAt: now,
      reviewEnergyRecovered: recoverable,
    },
  });

  return {
    energy: updatedStudent.energy,
    recovered: recoverable,
    alreadyReviewed: false,
  };
}
