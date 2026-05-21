import { MasteryBand, Prisma } from "@prisma/client";
import { getEffectiveEnergy, getLevelMeta, GAMIFICATION } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

const studentWorkspaceInclude = {
  classroom: {
    include: {
      missions: {
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "asc" },
        include: {
          challenges: {
            where: { adaptiveKind: "BASE" },
            orderBy: { orderIndex: "asc" },
          },
          progressRecords: true,
        },
      },
      students: {
        orderBy: [{ totalXP: "desc" }, { level: "desc" }],
        include: {
          user: true,
          missionProgress: true,
        },
      },
    },
  },
  user: true,
  missionProgress: {
    include: {
      mission: {
        include: {
          challenges: {
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
  },
  challengeAttempts: {
    include: {
      challenge: true,
    },
    orderBy: { answeredAt: "desc" },
  },
  inventoryItems: {
    orderBy: [{ equipped: "desc" }, { unlockedAt: "asc" }],
  },
  achievements: {
    include: {
      achievementDefinition: true,
    },
    orderBy: { unlockedAt: "desc" },
  },
  xpTransactions: {
    orderBy: { occurredAt: "desc" },
    take: 20,
  },
} satisfies Prisma.StudentProfileInclude;

type StudentWorkspace = Prisma.StudentProfileGetPayload<{
  include: typeof studentWorkspaceInclude;
}>;

function average(values: number[]) {
  if (!values.length) {
    return 0;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function getWeeklyProgress(workspace: StudentWorkspace) {
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);

  const weeklyXP = workspace.xpTransactions
    .filter((transaction) => transaction.occurredAt >= lastWeek)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return {
    weeklyXP,
    weeklyGoal: 220,
    progressPercent: Math.min(100, Math.round((weeklyXP / 220) * 100)),
  };
}

function getChallengeState(
  workspace: StudentWorkspace,
  missionId: string,
  challengeId: string,
) {
  const attempt = workspace.challengeAttempts.find((item) => item.challengeId === challengeId);
  const progress = workspace.missionProgress.find((item) => item.missionId === missionId);

  return {
    unlocked: !!progress,
    completed: !!attempt,
    correct: attempt?.isCorrect ?? false,
  };
}

export async function getStudentWorkspace(userId: string) {
  const workspace = await prisma.studentProfile.findUnique({
    where: { userId },
    include: studentWorkspaceInclude,
  });

  if (!workspace) {
    throw new Error("Student profile not found.");
  }

  const energyState = getEffectiveEnergy(workspace);
  const levelMeta = getLevelMeta(workspace.totalXP);
  const weekly = getWeeklyProgress(workspace);
  const ranking = workspace.classroom.students.map((student, index) => ({
    id: student.id,
    rank: index + 1,
    name: student.user.name,
    codename: student.codename,
    totalXP: student.totalXP,
    level: student.level,
    averageProgress: average(student.missionProgress.map((item) => item.progressPercent)),
    isCurrentPlayer: student.id === workspace.id,
  }));

  const missions = workspace.classroom.missions.map((mission, index) => {
    const progress = workspace.missionProgress.find((item) => item.missionId === mission.id);
    const attempts = workspace.challengeAttempts.filter((item) => item.missionId === mission.id);
    const completedChallengeIds = new Set(attempts.map((item) => item.challengeId));
    const completedChallenges = completedChallengeIds.size;
    const unlocked = index === 0 || !!progress;
    const currentChallenge =
      mission.challenges.find((challenge) => !completedChallengeIds.has(challenge.id)) ??
      mission.challenges[mission.challenges.length - 1];

    return {
      id: mission.id,
      title: mission.title,
      slug: mission.slug,
      subject: mission.subject,
      description: mission.description,
      narrative: mission.narrative,
      xpReward: mission.xpReward,
      progressPercent: progress?.progressPercent ?? 0,
      currentStage: progress?.currentStage ?? 1,
      lastCheckpoint: progress?.lastCheckpoint,
      unlocked,
      completed: !!progress?.completedAt,
      challengeCount: mission.challenges.length,
      completedChallenges,
      currentChallengeId: currentChallenge?.id,
      rewards: {
        xp: mission.xpReward,
        coins: mission.challenges.reduce((sum, challenge) => sum + challenge.rewardCoins, 0),
      },
      stages: mission.challenges.map((challenge) => ({
        id: challenge.id,
        orderIndex: challenge.orderIndex,
        title: challenge.title,
        prompt: challenge.prompt,
        xpReward: challenge.xpReward,
        rewardCoins: challenge.rewardCoins,
        ...getChallengeState(workspace, mission.id, challenge.id),
      })),
    };
  });

  const activeMission = missions.find((mission) => !mission.completed && mission.unlocked) ?? missions[0];
  const equippedItems = workspace.inventoryItems.filter((item) => item.equipped);
  const rewardCatalog = await prisma.rewardCatalog.findMany({
    orderBy: [{ coinCost: "asc" }, { createdAt: "asc" }],
  });

  return {
    profile: {
      id: workspace.id,
      name: workspace.user.name,
      codename: workspace.codename,
      avatarSeed: workspace.avatarSeed,
      level: levelMeta.level,
      levelTitle: levelMeta.title,
      levelProgressPercent: levelMeta.progressPercent,
      totalXP: workspace.totalXP,
      energy: energyState.energy,
      coins: workspace.coins,
      streakDays: workspace.streakDays,
    },
    weekly,
    classroom: {
      id: workspace.classroom.id,
      name: workspace.classroom.name,
      grade: workspace.classroom.grade,
    },
    missions,
    activeMission,
    ranking: ranking.slice(0, 8),
    inventory: {
      equippedItems,
      items: workspace.inventoryItems,
      shop: rewardCatalog.map((reward) => ({
        id: reward.id,
        slug: reward.slug,
        type: reward.type,
        rarity: reward.rarity,
        name: reward.name,
        description: reward.description,
        color: reward.color,
        coinCost: reward.coinCost,
        purchasable: reward.purchasable,
        owned: workspace.inventoryItems.some((item) => item.slug === reward.slug),
      })),
    },
    achievements: workspace.achievements.map((item) => ({
      id: item.id,
      code: item.achievementDefinition.code,
      name: item.achievementDefinition.name,
      description: item.achievementDefinition.description,
      unlockedAt: item.unlockedAt,
    })),
  };
}

export async function getStudentMission(userId: string, missionId: string) {
  const workspace = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      user: true,
      classroom: true,
      missionProgress: {
        where: { missionId },
      },
      challengeAttempts: {
        where: { missionId },
        orderBy: { answeredAt: "desc" },
      },
    },
  });

  if (!workspace) {
    throw new Error("Student profile not found.");
  }

  const mission = await prisma.mission.findFirst({
    where: {
      id: missionId,
      classroomId: workspace.classroomId,
      status: "PUBLISHED",
    },
    include: {
      challenges: {
        where: { adaptiveKind: "BASE" },
        orderBy: { orderIndex: "asc" },
      },
    },
  });

  if (!mission) {
    throw new Error("Mission not found.");
  }

  const attempts = workspace.challengeAttempts;
  const progress = workspace.missionProgress[0] ?? null;

  return {
    mission: {
      id: mission.id,
      title: mission.title,
      subject: mission.subject,
      description: mission.description,
      narrative: mission.narrative,
      xpReward: mission.xpReward,
      progressPercent: progress?.progressPercent ?? 0,
      currentStage: progress?.currentStage ?? 1,
      completed: !!progress?.completedAt,
      challenges: mission.challenges.map((challenge) => {
        const attempt = attempts.find((item) => item.challengeId === challenge.id);

        return {
          id: challenge.id,
          title: challenge.title,
          prompt: challenge.prompt,
          explanation: challenge.explanation,
          type: challenge.type,
          orderIndex: challenge.orderIndex,
          xpReward: challenge.xpReward,
          rewardCoins: challenge.rewardCoins,
          completed: !!attempt,
          isCorrect: attempt?.isCorrect ?? false,
        };
      }),
    },
    player: {
      id: workspace.id,
      codename: workspace.codename,
      level: getLevelMeta(workspace.totalXP).level,
      totalXP: workspace.totalXP,
      coins: workspace.coins,
      energy: getEffectiveEnergy(workspace).energy,
    },
  };
}

export async function getStudentChallenge(userId: string, challengeId: string) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      user: true,
      topicMasteries: true,
      challengeAttempts: {
        where: { challengeId },
        orderBy: { answeredAt: "desc" },
      },
    },
  });

  if (!student) {
    throw new Error("Student profile not found.");
  }

  const challenge = await prisma.challenge.findFirst({
    where: {
      id: challengeId,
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

  const previousAttempt = student.challengeAttempts[0] ?? null;
  const topicMastery = student.topicMasteries.find(
    (item) => item.subject === challenge.mission.subject && item.topic === challenge.topic,
  );
  const adaptiveChildren = challenge.mission.challenges.filter((item) => item.parentChallengeId === challenge.id);
  const supportMode =
    topicMastery?.masteryBand === MasteryBand.RISK || challenge.adaptiveKind === "REINFORCEMENT"
      ? "support"
      : topicMastery?.masteryBand === MasteryBand.ADVANCED || challenge.adaptiveKind === "BONUS"
        ? "mastery"
        : "standard";

  return {
    student: {
      id: student.id,
      name: student.user.name,
      codename: student.codename,
      totalXP: student.totalXP,
      coins: student.coins,
      energy: getEffectiveEnergy(student).energy,
      level: getLevelMeta(student.totalXP).level,
      levelTitle: getLevelMeta(student.totalXP).title,
    },
    mission: {
      id: challenge.mission.id,
      title: challenge.mission.title,
      narrative: challenge.mission.narrative,
    },
    challenge: {
      id: challenge.id,
      title: challenge.title,
      prompt: supportMode === "support" && challenge.promptLite ? challenge.promptLite : challenge.prompt,
      explanation:
        supportMode === "support" && challenge.explanationLite ? challenge.explanationLite : challenge.explanation,
      type: challenge.type,
      topic: challenge.topic,
      supportMode,
      complexityLevel: challenge.complexityLevel,
      orderIndex: challenge.orderIndex,
      xpReward: challenge.xpReward,
      rewardCoins: challenge.rewardCoins,
      options: Array.isArray(challenge.options) ? (challenge.options as string[]) : [],
      previousAttempt: previousAttempt
        ? {
            selectedAnswer: previousAttempt.selectedAnswer,
            isCorrect: previousAttempt.isCorrect,
            xpEarned: previousAttempt.xpEarned,
            coinsEarned: previousAttempt.coinsEarned,
            reviewCompletedAt: previousAttempt.reviewCompletedAt,
          }
        : null,
      nextChallengeId:
        challenge.mission.challenges.find((item) => item.orderIndex === challenge.orderIndex + 1)?.id ?? null,
      adaptiveChildren: adaptiveChildren.map((item) => ({
        id: item.id,
        title: item.title,
        kind: item.adaptiveKind,
      })),
      topicInsight: topicMastery
        ? {
            masteryBand: topicMastery.masteryBand,
            currentDifficulty: topicMastery.currentDifficulty,
            wrongStreak: topicMastery.wrongStreak,
            accuracyRate:
              topicMastery.attemptsCount > 0
                ? Math.round((topicMastery.correctCount / topicMastery.attemptsCount) * 100)
                : 0,
            averageResponseMs: topicMastery.averageResponseMs,
          }
        : null,
    },
  };
}
