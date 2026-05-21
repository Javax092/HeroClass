import { MissionStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const teacherWorkspaceInclude = {
  classrooms: {
    orderBy: { name: "asc" },
    include: {
      students: {
        orderBy: { totalXP: "desc" },
        include: {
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
        },
      },
      missions: {
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        include: {
          challenges: {
            orderBy: { orderIndex: "asc" },
          },
          progressRecords: {
            include: {
              studentProfile: {
                include: { user: true },
              },
            },
          },
        },
      },
    },
  },
  missions: {
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      classroom: true,
      challenges: {
        orderBy: { orderIndex: "asc" },
      },
      progressRecords: {
        include: {
          studentProfile: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.TeacherProfileInclude;

type TeacherWorkspace = Prisma.TeacherProfileGetPayload<{
  include: typeof teacherWorkspaceInclude;
}>;

type RankingEntry = {
  studentId: string;
  name: string;
  codename: string;
  classroomName: string;
  totalXP: number;
  level: number;
  averageProgress: number;
  riskLevel: "low" | "medium" | "high";
};

function average(values: number[]) {
  if (!values.length) {
    return 0;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function getRiskLevel(profile: TeacherWorkspace["classrooms"][number]["students"][number]) {
  const avgProgress = average(profile.missionProgress.map((item) => item.progressPercent));

  if (avgProgress < 45 || profile.totalXP < 100) {
    return "high" as const;
  }

  if (avgProgress < 70 || profile.streakDays <= 2) {
    return "medium" as const;
  }

  return "low" as const;
}

function buildRanking(workspace: TeacherWorkspace): RankingEntry[] {
  return workspace.classrooms
    .flatMap((classroom) =>
      classroom.students.map((student) => ({
        studentId: student.id,
        name: student.user.name,
        codename: student.codename,
        classroomName: classroom.name,
        totalXP: student.totalXP,
        level: student.level,
        averageProgress: average(student.missionProgress.map((item) => item.progressPercent)),
        riskLevel: getRiskLevel(student),
      })),
    )
    .sort((a, b) => b.totalXP - a.totalXP || b.averageProgress - a.averageProgress);
}

function buildChallengeInsights(workspace: TeacherWorkspace) {
  return workspace.missions
    .flatMap((mission) => {
      const classroomStudentCount =
        workspace.classrooms.find((classroom) => classroom.id === mission.classroomId)?.students.length ?? 0;
      const assigned = mission.progressRecords.length || classroomStudentCount || 1;

      return mission.challenges.map((challenge, index) => {
        const checkpointThreshold = Math.round(((index + 1) / mission.challenges.length) * 100);
        const reached = mission.progressRecords.filter(
          (record) => record.progressPercent >= checkpointThreshold,
        ).length;
        const estimatedErrorRate = Math.max(
          6,
          Math.round(((assigned - reached) / assigned) * 100),
        );

        return {
          id: challenge.id,
          missionTitle: mission.title,
          title: challenge.title,
          type: challenge.type,
          estimatedErrorRate,
          reached,
          assigned,
          note: `Sinal estimado pela queda após ${checkpointThreshold}% da missão.`,
        };
      });
    })
    .sort((a, b) => b.estimatedErrorRate - a.estimatedErrorRate);
}

function buildRecommendations(
  strugglingCount: number,
  averageProgress: number,
  hardestChallenge: ReturnType<typeof buildChallengeInsights>[number] | undefined,
) {
  const recommendations = [];

  if (strugglingCount > 0) {
    recommendations.push({
      title: "Agrupar reforço rápido",
      text: `${strugglingCount} alunos pedem intervenção curta de 10 minutos antes da próxima rodada.`,
    });
  }

  if (averageProgress < 70) {
    recommendations.push({
      title: "Quebrar a missão em checkpoints menores",
      text: "O avanço médio ainda está baixo. Uma etapa extra tende a reduzir abandono no meio da trilha.",
    });
  }

  if (hardestChallenge) {
    recommendations.push({
      title: `Revisar ${hardestChallenge.title}`,
      text: `O maior atrito está em ${hardestChallenge.missionTitle}. Vale modelar o desafio ao vivo antes da tentativa individual.`,
    });
  }

  return recommendations.slice(0, 3);
}

export async function getTeacherWorkspace(userId: string) {
  const workspace = await prisma.teacherProfile.findUnique({
    where: { userId },
    include: teacherWorkspaceInclude,
  });

  if (!workspace) {
    throw new Error("Teacher profile not found.");
  }

  const [topicMasteries, challengeAttempts] = await Promise.all([
    prisma.studentTopicMastery.findMany({
      where: {
        studentProfile: {
          classroom: {
            teacherProfileId: workspace.id,
          },
        },
      },
      include: {
        studentProfile: {
          include: {
            user: true,
            classroom: true,
          },
        },
      },
    }),
    prisma.challengeAttempt.findMany({
      where: {
        mission: {
          teacherProfileId: workspace.id,
        },
      },
      include: {
        challenge: true,
        studentProfile: {
          include: {
            user: true,
          },
        },
      },
    }),
  ]);

  const ranking = buildRanking(workspace);
  const allMissionProgress = workspace.missions.flatMap((mission) =>
    mission.progressRecords.map((record) => record.progressPercent),
  );
  const averageProgress = average(allMissionProgress);
  const activeMissions = workspace.missions.filter((mission) => mission.status === MissionStatus.PUBLISHED);
  const strugglingStudents = ranking.filter((student) => student.riskLevel !== "low");
  const challengeInsights = buildChallengeInsights(workspace);
  const riskTopicByStudent = new Map<string, string>();

  const topicInsights = topicMasteries
    .reduce<
      Map<
        string,
        {
          subject: string;
          topic: string;
          attemptsCount: number;
          correctCount: number;
          averageResponseMsValues: number[];
          riskStudents: number;
        }
      >
    >((acc, mastery) => {
      const key = `${mastery.subject}::${mastery.topic}`;
      const current = acc.get(key) ?? {
        subject: mastery.subject,
        topic: mastery.topic,
        attemptsCount: 0,
        correctCount: 0,
        averageResponseMsValues: [],
        riskStudents: 0,
      };

      current.attemptsCount += mastery.attemptsCount;
      current.correctCount += mastery.correctCount;
      if (mastery.averageResponseMs > 0) {
        current.averageResponseMsValues.push(mastery.averageResponseMs);
      }
      if (mastery.masteryBand === "RISK") {
        current.riskStudents += 1;
        riskTopicByStudent.set(
          mastery.studentProfileId,
          mastery.topic,
        );
      }
      acc.set(key, current);
      return acc;
    }, new Map())
    .values();

  const normalizedTopicInsights = Array.from(topicInsights)
    .map((item) => ({
      subject: item.subject,
      topic: item.topic,
      accuracyRate: item.attemptsCount ? Math.round((item.correctCount / item.attemptsCount) * 100) : 0,
      averageResponseMs: average(item.averageResponseMsValues),
      riskStudents: item.riskStudents,
    }))
    .sort((a, b) => a.accuracyRate - b.accuracyRate || b.riskStudents - a.riskStudents);

  const classrooms = workspace.classrooms.map((classroom) => {
    const students = classroom.students.map((student) => ({
      id: student.id,
      name: student.user.name,
      codename: student.codename,
      level: student.level,
      totalXP: student.totalXP,
      averageProgress: average(student.missionProgress.map((item) => item.progressPercent)),
      streakDays: student.streakDays,
      riskLevel: getRiskLevel(student),
    }));

    return {
      id: classroom.id,
      name: classroom.name,
      grade: classroom.grade,
      studentCount: students.length,
      averageProgress: average(students.map((student) => student.averageProgress)),
      activeMissionCount: classroom.missions.filter((mission) => mission.status === MissionStatus.PUBLISHED)
        .length,
      students,
    };
  });

  const missions = workspace.missions.map((mission) => ({
    id: mission.id,
    title: mission.title,
    subject: mission.subject,
    description: mission.description,
    status: mission.status,
    xpReward: mission.xpReward,
    classroomName: mission.classroom.name,
    classroomId: mission.classroomId,
    challengeCount: mission.challenges.length,
    averageProgress: average(mission.progressRecords.map((record) => record.progressPercent)),
    completionCount: mission.progressRecords.filter((record) => record.completedAt).length,
    studentCount: mission.progressRecords.length,
    challenges: mission.challenges.map((challenge) => ({
      id: challenge.id,
      title: challenge.title,
      prompt: challenge.prompt,
      type: challenge.type,
      orderIndex: challenge.orderIndex,
      xpReward: challenge.xpReward,
    })),
  }));

  const actualChallengeInsights = workspace.missions
    .flatMap((mission) =>
      mission.challenges.map((challenge) => {
        const attempts = challengeAttempts.filter((attempt) => attempt.challengeId === challenge.id);
        const correctCount = attempts.filter((attempt) => attempt.isCorrect).length;
        const accuracyRate = attempts.length ? Math.round((correctCount / attempts.length) * 100) : 0;
        const averageResponseMs = average(
          attempts
            .map((attempt) => attempt.responseTimeMs ?? 0)
            .filter((value) => value > 0),
        );

        return {
          id: challenge.id,
          missionTitle: mission.title,
          title: challenge.title,
          type: challenge.type,
          estimatedErrorRate: attempts.length ? 100 - accuracyRate : 0,
          reached: correctCount,
          assigned: attempts.length,
          note:
            averageResponseMs > 0
              ? `Tempo médio ${Math.round(averageResponseMs / 1000)}s.`
              : "Ainda sem tempo médio consolidado.",
        };
      }),
    )
    .sort((a, b) => b.estimatedErrorRate - a.estimatedErrorRate);

  return {
    teacher: {
      id: workspace.id,
      headline: workspace.headline,
    },
    summary: {
      totalStudents: ranking.length,
      activeMissions: activeMissions.length,
      averageProgress,
      strugglingStudents: strugglingStudents.length,
    },
    ranking: ranking.slice(0, 5),
    classrooms,
    missions,
    reports: {
      lowPerformanceStudents: strugglingStudents.slice(0, 6).map((student) => ({
        ...student,
        difficultyTopic: riskTopicByStudent.get(student.studentId) ?? null,
      })),
      challengeInsights: (actualChallengeInsights[0]?.assigned ? actualChallengeInsights : challengeInsights).slice(0, 6),
      topicInsights: normalizedTopicInsights.slice(0, 6),
      recommendations: buildRecommendations(
        strugglingStudents.length,
        averageProgress,
        (actualChallengeInsights[0]?.assigned ? actualChallengeInsights : challengeInsights)[0],
      ),
    },
  };
}
