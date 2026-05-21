import { AdaptiveChallengeKind, ChallengeType, MasteryBand, type PrismaClient, type Prisma } from "@prisma/client";

type DbClient = PrismaClient | Prisma.TransactionClient;

export type TopicPerformanceSnapshot = {
  subject: string;
  topic: string;
  attemptsCount: number;
  correctCount: number;
  currentCorrectStreak: number;
  wrongStreak: number;
  bestCorrectStreak: number;
  averageResponseMs: number;
};

export function getAccuracyRate(snapshot: Pick<TopicPerformanceSnapshot, "attemptsCount" | "correctCount">) {
  if (!snapshot.attemptsCount) {
    return 0;
  }

  return Math.round((snapshot.correctCount / snapshot.attemptsCount) * 100);
}

export function getMasteryBand(snapshot: TopicPerformanceSnapshot) {
  const accuracyRate = getAccuracyRate(snapshot);

  if (snapshot.attemptsCount < 3) {
    return MasteryBand.BUILDING;
  }

  if (accuracyRate < 45 || snapshot.wrongStreak >= 3 || snapshot.averageResponseMs > 65000) {
    return MasteryBand.RISK;
  }

  if (accuracyRate >= 85 && snapshot.bestCorrectStreak >= 4 && snapshot.averageResponseMs < 30000) {
    return MasteryBand.ADVANCED;
  }

  if (accuracyRate >= 65) {
    return MasteryBand.READY;
  }

  return MasteryBand.BUILDING;
}

export function getDifficultyTier(snapshot: TopicPerformanceSnapshot) {
  const band = getMasteryBand(snapshot);

  if (band === MasteryBand.RISK) {
    return 1;
  }

  if (band === MasteryBand.BUILDING) {
    return 2;
  }

  if (band === MasteryBand.READY) {
    return 3;
  }

  return 4;
}

export function buildSimplerExplanation(baseExplanation: string | null | undefined, topic: string) {
  if (baseExplanation?.trim()) {
    const sentence = baseExplanation.trim();
    return `Vamos por partes: ${sentence}`;
  }

  return `Vamos por partes: observe a ideia principal de ${topic}, compare as opções com calma e elimine as que mudam o significado pedido.`;
}

function buildReinforcementPayload(params: {
  challengeTitle: string;
  topic: string;
  promptLite?: string | null;
  explanationLite?: string | null;
  options: string[];
  correctAnswer?: string | null;
}) {
  return {
    title: `Reforço • ${params.challengeTitle}`,
    prompt:
      params.promptLite?.trim() ||
      `Vamos simplificar ${params.topic}. Escolha a alternativa que mantém a ideia principal.`,
    explanation:
      params.explanationLite?.trim() || buildSimplerExplanation(null, params.topic),
    options: params.options,
    correctAnswer: params.correctAnswer,
    type: ChallengeType.QUIZ,
    xpReward: 18,
    rewardCoins: 4,
    complexityLevel: 1,
    adaptiveKind: AdaptiveChallengeKind.REINFORCEMENT,
  };
}

function buildBonusPayload(params: {
  challengeTitle: string;
  topic: string;
  options: string[];
  correctAnswer?: string | null;
}) {
  const reversed = [...params.options].reverse();

  return {
    title: `Bônus • ${params.challengeTitle}`,
    prompt: `Desafio bônus de ${params.topic}: agora escolha a alternativa que continua correta em um contexto um pouco mais avançado.`,
    explanation: `Ótimo domínio em ${params.topic}. Este bônus existe para ampliar seu raciocínio sem pular etapas.`,
    options: reversed.length === 4 ? reversed : params.options,
    correctAnswer: params.correctAnswer,
    type: ChallengeType.PUZZLE,
    xpReward: 28,
    rewardCoins: 8,
    complexityLevel: 4,
    adaptiveKind: AdaptiveChallengeKind.BONUS,
  };
}

export async function upsertTopicMastery(
  client: DbClient,
  params: {
    studentProfileId: string;
    subject: string;
    topic: string;
    isCorrect: boolean;
    responseTimeMs?: number | null;
  },
) {
  const current = await client.studentTopicMastery.findUnique({
    where: {
      studentProfileId_subject_topic: {
        studentProfileId: params.studentProfileId,
        subject: params.subject,
        topic: params.topic,
      },
    },
  });

  const attemptsCount = (current?.attemptsCount ?? 0) + 1;
  const correctCount = (current?.correctCount ?? 0) + (params.isCorrect ? 1 : 0);
  const wrongStreak = params.isCorrect ? 0 : (current?.wrongStreak ?? 0) + 1;
  const currentCorrectStreak = params.isCorrect ? (current?.currentCorrectStreak ?? 0) + 1 : 0;
  const bestCorrectStreak = Math.max(current?.bestCorrectStreak ?? 0, currentCorrectStreak);
  const averageResponseMs = params.responseTimeMs
    ? Math.round(
        ((current?.averageResponseMs ?? 0) * (current?.attemptsCount ?? 0) + params.responseTimeMs) /
          attemptsCount,
      )
    : current?.averageResponseMs ?? 0;

  const snapshot = {
    subject: params.subject,
    topic: params.topic,
    attemptsCount,
    correctCount,
    currentCorrectStreak,
    wrongStreak,
    bestCorrectStreak,
    averageResponseMs,
  };

  return client.studentTopicMastery.upsert({
    where: {
      studentProfileId_subject_topic: {
        studentProfileId: params.studentProfileId,
        subject: params.subject,
        topic: params.topic,
      },
    },
    update: {
      attemptsCount,
      correctCount,
      currentCorrectStreak,
      wrongStreak,
      bestCorrectStreak,
      averageResponseMs,
      masteryBand: getMasteryBand(snapshot),
      currentDifficulty: getDifficultyTier(snapshot),
      lastPracticedAt: new Date(),
    },
    create: {
      studentProfileId: params.studentProfileId,
      subject: params.subject,
      topic: params.topic,
      attemptsCount,
      correctCount,
      currentCorrectStreak,
      wrongStreak,
      bestCorrectStreak,
      averageResponseMs,
      masteryBand: getMasteryBand(snapshot),
      currentDifficulty: getDifficultyTier(snapshot),
      lastPracticedAt: new Date(),
    },
  });
}

export async function ensureAdaptiveChallenge(
  client: DbClient,
  params: {
    missionId: string;
    challenge: {
      id: string;
      title: string;
      topic: string;
      promptLite?: string | null;
      explanationLite?: string | null;
      options: Prisma.JsonValue | null;
      correctAnswer?: string | null;
      orderIndex: number;
    };
    masteryBand: MasteryBand;
  },
) {
  const options = Array.isArray(params.challenge.options)
    ? (params.challenge.options.filter((item): item is string => typeof item === "string"))
    : [];

  if (options.length !== 4 || !params.challenge.correctAnswer) {
    return null;
  }

  const adaptiveKind =
    params.masteryBand === MasteryBand.RISK
      ? AdaptiveChallengeKind.REINFORCEMENT
      : params.masteryBand === MasteryBand.ADVANCED
        ? AdaptiveChallengeKind.BONUS
        : null;

  if (!adaptiveKind) {
    return null;
  }

  const existing = await client.challenge.findFirst({
    where: {
      missionId: params.missionId,
      parentChallengeId: params.challenge.id,
      adaptiveKind,
    },
  });

  if (existing) {
    return existing;
  }

  const lastOrder = await client.challenge.aggregate({
    where: { missionId: params.missionId },
    _max: { orderIndex: true },
  });
  const orderIndex = (lastOrder._max.orderIndex ?? params.challenge.orderIndex) + 1;
  const payload =
    adaptiveKind === AdaptiveChallengeKind.REINFORCEMENT
      ? buildReinforcementPayload({
          challengeTitle: params.challenge.title,
          topic: params.challenge.topic,
          promptLite: params.challenge.promptLite,
          explanationLite: params.challenge.explanationLite,
          options,
          correctAnswer: params.challenge.correctAnswer,
        })
      : buildBonusPayload({
          challengeTitle: params.challenge.title,
          topic: params.challenge.topic,
          options,
          correctAnswer: params.challenge.correctAnswer,
        });

  return client.challenge.create({
    data: {
      missionId: params.missionId,
      parentChallengeId: params.challenge.id,
      orderIndex,
      ...payload,
    },
  });
}
