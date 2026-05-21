import bcrypt from "bcryptjs";
import { ChallengeType, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo123456", 10);

  const school = await prisma.school.upsert({
    where: { slug: "HeroClass-demo-school" },
    update: {},
    create: {
      name: "Escola Horizonte Quest",
      slug: "HeroClass-demo-school",
    },
  });

  const teacherUser = await prisma.user.upsert({
    where: { email: "professor@HeroClass.school" },
    update: {
      name: "Lia Novaes",
      passwordHash,
      role: "TEACHER",
      schoolId: school.id,
    },
    create: {
      email: "professor@HeroClass.school",
      name: "Lia Novaes",
      passwordHash,
      role: "TEACHER",
      schoolId: school.id,
    },
  });

  const teacherProfile = await prisma.teacherProfile.upsert({
    where: { userId: teacherUser.id },
    update: {
      headline: "Mentora das missões de matemática",
      avatarSeed: "lia-novaes",
    },
    create: {
      userId: teacherUser.id,
      headline: "Mentora das missões de matemática",
      avatarSeed: "lia-novaes",
    },
  });

  const classroom = await prisma.classroom.upsert({
    where: { id: "demo-classroom-5a" },
    update: {
      name: "5º Ano A",
      grade: "5º ano",
      schoolId: school.id,
      teacherProfileId: teacherProfile.id,
    },
    create: {
      id: "demo-classroom-5a",
      name: "5º Ano A",
      grade: "5º ano",
      schoolId: school.id,
      teacherProfileId: teacherProfile.id,
    },
  });

  const rewardCatalogSeeds = [
    {
      slug: "badge-primeira-missao",
      type: "BADGE",
      rarity: "RARE",
      name: "Primeira Missão",
      description: "Liberado ao concluir a primeira missão completa.",
      color: "#64d8ff",
      coinCost: 0,
      purchasable: false,
    },
    {
      slug: "badge-5-acertos",
      type: "BADGE",
      rarity: "EPIC",
      name: "5 Acertos Seguidos",
      description: "Mantém cinco respostas corretas em sequência.",
      color: "#69f0ae",
      coinCost: 0,
      purchasable: false,
    },
    {
      slug: "badge-mestre-fracoes",
      type: "BADGE",
      rarity: "EPIC",
      name: "Mestre das Frações",
      description: "Completa a trilha de frações e domina os checkpoints.",
      color: "#ffd166",
      coinCost: 0,
      purchasable: false,
    },
    {
      slug: "badge-participacao-diaria",
      type: "BADGE",
      rarity: "RARE",
      name: "Participação Diária",
      description: "Mantém presença ativa em sequência diária.",
      color: "#ff8b6b",
      coinCost: 0,
      purchasable: false,
    },
    {
      slug: "skin-cosmic-runner",
      type: "SKIN",
      rarity: "EPIC",
      name: "Cosmic Runner",
      description: "Skin neon com trilha brilhante para missões rápidas.",
      color: "#69f0ae",
      coinCost: 90,
      purchasable: true,
    },
    {
      slug: "mascot-quark-fox",
      type: "MASCOT",
      rarity: "RARE",
      name: "Quark Fox",
      description:
        "Mascote ágil que vibra sempre que um checkpoint é liberado.",
      color: "#ffd166",
      coinCost: 70,
      purchasable: true,
    },
    {
      slug: "skin-aurora-grid",
      type: "SKIN",
      rarity: "LEGENDARY",
      name: "Aurora Grid",
      description: "Skin premium com rastro holográfico para runs longas.",
      color: "#64d8ff",
      coinCost: 160,
      purchasable: true,
    },
  ] as const;

  for (const reward of rewardCatalogSeeds) {
    await prisma.rewardCatalog.upsert({
      where: { slug: reward.slug },
      update: reward,
      create: reward,
    });
  }

  const rewardCatalog = await prisma.rewardCatalog.findMany();
  const rewardBySlug = new Map(
    rewardCatalog.map((reward) => [reward.slug, reward]),
  );

  const achievementSeeds = [
    {
      code: "FIRST_MISSION",
      name: "Primeira Missão",
      description: "Fechou a primeira missão completa.",
      rewardCatalogId: rewardBySlug.get("badge-primeira-missao")?.id,
    },
    {
      code: "FIVE_CORRECT_STREAK",
      name: "5 Acertos Seguidos",
      description: "Conseguiu uma sequência limpa de cinco respostas corretas.",
      rewardCatalogId: rewardBySlug.get("badge-5-acertos")?.id,
    },
    {
      code: "FRACTION_MASTER",
      name: "Mestre das Frações",
      description: "Dominou a operação de frações e fechou o boss final.",
      rewardCatalogId: rewardBySlug.get("badge-mestre-fracoes")?.id,
    },
    {
      code: "DAILY_PARTICIPATION",
      name: "Participação Diária",
      description: "Entrou em sequência de participação recorrente.",
      rewardCatalogId: rewardBySlug.get("badge-participacao-diaria")?.id,
    },
  ] as const;

  for (const achievement of achievementSeeds) {
    await prisma.achievementDefinition.upsert({
      where: { code: achievement.code },
      update: achievement,
      create: achievement,
    });
  }

  const studentSeeds = [
    [
      "alice@HeroClass.school",
      "Alice Rocha",
      "Pixel Lynx",
      160,
      7,
      80,
      "pixel-lynx",
    ],
    [
      "bruno@HeroClass.school",
      "Bruno Mota",
      "Nova Bolt",
      120,
      6,
      54,
      "nova-bolt",
    ],
    [
      "clara@HeroClass.school",
      "Clara Lima",
      "Orbit Bloom",
      140,
      5,
      67,
      "orbit-bloom",
    ],
    [
      "diego@HeroClass.school",
      "Diego Alves",
      "Turbo Quark",
      90,
      4,
      32,
      "turbo-quark",
    ],
    [
      "eloa@HeroClass.school",
      "Eloa Santos",
      "Star Byte",
      175,
      8,
      110,
      "star-byte",
    ],
  ] as const;

  const studentProfiles = [];

  for (const [
    email,
    name,
    codename,
    totalXP,
    energy,
    coins,
    avatarSeed,
  ] of studentSeeds) {
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name,
        passwordHash,
        role: "STUDENT",
        schoolId: school.id,
      },
      create: {
        email,
        name,
        passwordHash,
        role: "STUDENT",
        schoolId: school.id,
      },
    });

    const profile = await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: {
        classroomId: classroom.id,
        codename,
        level: Math.max(1, Math.ceil(totalXP / 60)),
        totalXP,
        streakDays: 3,
        energy,
        coins,
        avatarSeed,
      },
      create: {
        userId: user.id,
        classroomId: classroom.id,
        codename,
        level: Math.max(1, Math.ceil(totalXP / 60)),
        totalXP,
        streakDays: 3,
        energy,
        coins,
        avatarSeed,
      },
    });

    studentProfiles.push({ user, profile, totalXP });
  }

  const mission = await prisma.mission.upsert({
    where: { slug: "operacao-fracao-turbo" },
    update: {
      title: "Operação Fração Turbo",
      subject: "Matemática",
      description:
        "Missão de frações com progressão em três etapas e bônus por precisão.",
      narrative:
        "A cidade Prismática perdeu o equilíbrio das porções. Sua equipe precisa restaurar a energia dos distritos usando frações equivalentes, composições e raciocínio rápido.",
      status: "PUBLISHED",
      xpReward: 120,
      schoolId: school.id,
      classroomId: classroom.id,
      teacherProfileId: teacherProfile.id,
    },
    create: {
      title: "Operação Fração Turbo",
      slug: "operacao-fracao-turbo",
      subject: "Matemática",
      description:
        "Missão de frações com progressão em três etapas e bônus por precisão.",
      narrative:
        "A cidade Prismática perdeu o equilíbrio das porções. Sua equipe precisa restaurar a energia dos distritos usando frações equivalentes, composições e raciocínio rápido.",
      status: "PUBLISHED",
      xpReward: 120,
      schoolId: school.id,
      classroomId: classroom.id,
      teacherProfileId: teacherProfile.id,
    },
  });

  await prisma.challenge.deleteMany({ where: { missionId: mission.id } });

  await prisma.challenge.createMany({
    data: [
      {
        missionId: mission.id,
        title: "Radar de Frações",
        topic: "frações equivalentes",
        prompt: "Qual opção mostra uma fração equivalente a 1/2?",
        promptLite: "Qual opção vale o mesmo que metade?",
        explanation:
          "2/4 representa a mesma quantidade que 1/2. Dobrar numerador e denominador mantém o valor.",
        explanationLite: "Metade é a mesma coisa que duas partes de quatro.",
        options: ["2/4", "3/5", "1/3", "4/10"],
        correctAnswer: "2/4",
        rewardCoins: 12,
        complexityLevel: 2,
        type: ChallengeType.QUIZ,
        orderIndex: 1,
        xpReward: 30,
      },
      {
        missionId: mission.id,
        title: "Montagem de Pizza",
        topic: "soma de frações",
        prompt: "Quais duas frações completam 1 inteiro quando somadas?",
        promptLite: "Quais partes juntas formam uma pizza inteira?",
        explanation: "1/4 + 3/4 formam 4/4, que é um inteiro completo.",
        explanationLite:
          "Quando juntamos 1/4 com 3/4, temos 4/4, que é um todo.",
        options: ["1/4 e 3/4", "1/3 e 1/3", "2/5 e 1/5", "1/2 e 1/4"],
        correctAnswer: "1/4 e 3/4",
        rewardCoins: 16,
        complexityLevel: 3,
        type: ChallengeType.PUZZLE,
        orderIndex: 2,
        xpReward: 40,
      },
      {
        missionId: mission.id,
        title: "Boss Final",
        topic: "problemas com frações",
        prompt:
          "Uma nave usou 3/8 de energia pela manhã e 1/8 à tarde. Quanto restou?",
        promptLite: "Se a nave gastou 4/8 de energia, quanto sobrou?",
        explanation:
          "Foram usados 4/8, ou 1/2. Portanto, restou 1/2 de energia.",
        explanationLite: "Se metade foi usada, metade continuou guardada.",
        options: ["1/2", "3/8", "5/8", "1/4"],
        correctAnswer: "1/2",
        rewardCoins: 24,
        complexityLevel: 4,
        type: ChallengeType.QUIZ,
        orderIndex: 3,
        xpReward: 50,
      },
    ],
  });

  const challenges = await prisma.challenge.findMany({
    where: { missionId: mission.id },
    orderBy: { orderIndex: "asc" },
  });

  for (const [index, { user, profile, totalXP }] of studentProfiles.entries()) {
    await prisma.studentMissionProgress.upsert({
      where: {
        studentProfileId_missionId: {
          studentProfileId: profile.id,
          missionId: mission.id,
        },
      },
      update: {
        progressPercent: 40 + index * 7,
        currentStage: Math.min(index + 1, 3),
        lastCheckpoint: `checkpoint-${Math.min(index + 1, 3)}`,
      },
      create: {
        studentProfileId: profile.id,
        missionId: mission.id,
        progressPercent: 40 + index * 7,
        currentStage: Math.min(index + 1, 3),
        lastCheckpoint: `checkpoint-${Math.min(index + 1, 3)}`,
      },
    });

    await prisma.xPTransaction.upsert({
      where: {
        id: `xp-${profile.id}`,
      },
      update: {
        amount: totalXP,
        sourceType: "MISSION",
        sourceLabel: "Progressão inicial",
        userId: user.id,
        studentProfileId: profile.id,
      },
      create: {
        id: `xp-${profile.id}`,
        amount: totalXP,
        sourceType: "MISSION",
        sourceLabel: "Progressão inicial",
        userId: user.id,
        studentProfileId: profile.id,
      },
    });

    await prisma.inventoryItem.upsert({
      where: {
        studentProfileId_slug: {
          studentProfileId: profile.id,
          slug: "badge-primeira-missao",
        },
      },
      update: {
        rewardCatalogId: rewardBySlug.get("badge-primeira-missao")?.id,
        type: "BADGE",
        rarity: index > 2 ? "RARE" : "COMMON",
        name: "Primeira Missão",
        description:
          "Badge de reconhecimento por completar uma jornada inteira.",
        color: "#64d8ff",
        equipped: index === 0,
      },
      create: {
        studentProfileId: profile.id,
        rewardCatalogId: rewardBySlug.get("badge-primeira-missao")?.id,
        type: "BADGE",
        rarity: index > 2 ? "RARE" : "COMMON",
        name: "Primeira Missão",
        slug: "badge-primeira-missao",
        description:
          "Badge de reconhecimento por completar uma jornada inteira.",
        color: "#64d8ff",
        equipped: index === 0,
      },
    });

    await prisma.inventoryItem.upsert({
      where: {
        studentProfileId_slug: {
          studentProfileId: profile.id,
          slug: "skin-cosmic-runner",
        },
      },
      update: {
        rewardCatalogId: rewardBySlug.get("skin-cosmic-runner")?.id,
        type: "SKIN",
        rarity: "EPIC",
        name: "Cosmic Runner",
        description: "Skin neon com trilha brilhante para missões rápidas.",
        color: "#69f0ae",
        equipped: index === 1,
      },
      create: {
        studentProfileId: profile.id,
        rewardCatalogId: rewardBySlug.get("skin-cosmic-runner")?.id,
        type: "SKIN",
        rarity: "EPIC",
        name: "Cosmic Runner",
        slug: "skin-cosmic-runner",
        description: "Skin neon com trilha brilhante para missões rápidas.",
        color: "#69f0ae",
        equipped: index === 1,
      },
    });

    await prisma.inventoryItem.upsert({
      where: {
        studentProfileId_slug: {
          studentProfileId: profile.id,
          slug: "mascot-quark-fox",
        },
      },
      update: {
        rewardCatalogId: rewardBySlug.get("mascot-quark-fox")?.id,
        type: "MASCOT",
        rarity: "RARE",
        name: "Quark Fox",
        description:
          "Mascote ágil que vibra sempre que um checkpoint é liberado.",
        color: "#ffd166",
        equipped: index === 2,
      },
      create: {
        studentProfileId: profile.id,
        rewardCatalogId: rewardBySlug.get("mascot-quark-fox")?.id,
        type: "MASCOT",
        rarity: "RARE",
        name: "Quark Fox",
        slug: "mascot-quark-fox",
        description:
          "Mascote ágil que vibra sempre que um checkpoint é liberado.",
        color: "#ffd166",
        equipped: index === 2,
      },
    });

    await prisma.studentTopicMastery.upsert({
      where: {
        studentProfileId_subject_topic: {
          studentProfileId: profile.id,
          subject: "Matemática",
          topic: index < 2 ? "frações equivalentes" : "soma de frações",
        },
      },
      update: {
        currentDifficulty: index === 3 ? 1 : index === 0 ? 4 : 3,
        masteryBand:
          index === 3 ? "RISK" : index === 0 ? "ADVANCED" : "BUILDING",
        attemptsCount: 3 + index,
        correctCount: index === 3 ? 1 : 2 + index,
        currentCorrectStreak: index === 0 ? 3 : 0,
        wrongStreak: index === 3 ? 2 : 0,
        bestCorrectStreak: index === 0 ? 5 : 2,
        averageResponseMs: index === 3 ? 68000 : 26000 + index * 5000,
        lastPracticedAt: new Date(),
      },
      create: {
        studentProfileId: profile.id,
        subject: "Matemática",
        topic: index < 2 ? "frações equivalentes" : "soma de frações",
        currentDifficulty: index === 3 ? 1 : index === 0 ? 4 : 3,
        masteryBand:
          index === 3 ? "RISK" : index === 0 ? "ADVANCED" : "BUILDING",
        attemptsCount: 3 + index,
        correctCount: index === 3 ? 1 : 2 + index,
        currentCorrectStreak: index === 0 ? 3 : 0,
        wrongStreak: index === 3 ? 2 : 0,
        bestCorrectStreak: index === 0 ? 5 : 2,
        averageResponseMs: index === 3 ? 68000 : 26000 + index * 5000,
        lastPracticedAt: new Date(),
      },
    });
  }

  const [firstChallenge, secondChallenge] = challenges;
  const leadStudent = studentProfiles[0]?.profile;

  if (leadStudent && firstChallenge && secondChallenge) {
    await prisma.challengeAttempt.deleteMany({
      where: {
        studentProfileId: leadStudent.id,
        challengeId: {
          in: [firstChallenge.id, secondChallenge.id],
        },
      },
    });

    await prisma.challengeAttempt.create({
      data: {
        studentProfileId: leadStudent.id,
        challengeId: firstChallenge.id,
        missionId: mission.id,
        attemptNumber: 1,
        selectedAnswer: "2/4",
        isCorrect: true,
        xpEarned: 30,
        coinsEarned: 12,
        responseTimeMs: 18000,
      },
    });

    await prisma.challengeAttempt.create({
      data: {
        studentProfileId: leadStudent.id,
        challengeId: secondChallenge.id,
        missionId: mission.id,
        attemptNumber: 1,
        selectedAnswer: "1/2 e 1/4",
        isCorrect: false,
        xpEarned: 10,
        coinsEarned: 4,
        responseTimeMs: 47000,
        errorStreakAtTime: 1,
      },
    });

    const firstMissionAchievement =
      await prisma.achievementDefinition.findUnique({
        where: { code: "FIRST_MISSION" },
      });

    if (firstMissionAchievement) {
      await prisma.studentAchievement.upsert({
        where: {
          studentProfileId_achievementDefinitionId: {
            studentProfileId: leadStudent.id,
            achievementDefinitionId: firstMissionAchievement.id,
          },
        },
        update: {},
        create: {
          studentProfileId: leadStudent.id,
          achievementDefinitionId: firstMissionAchievement.id,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
