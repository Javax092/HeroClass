import { ChallengeType, MissionStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const missionChallengeDraftSchema = z.object({
  title: z.string().trim().min(1).max(100),
  prompt: z.string().trim().min(1).max(240),
  type: z.nativeEnum(ChallengeType).default(ChallengeType.QUIZ),
  options: z.array(z.string().trim().min(1).max(120)).length(4).optional(),
  correctAnswer: z.string().trim().min(1).max(120).optional(),
  explanation: z.string().trim().min(1).max(280).optional(),
  xpReward: z.coerce.number().int().min(5).max(300),
  rewardCoins: z.coerce.number().int().min(0).max(200).default(0),
});

export const missionDraftSchema = z.object({
  title: z.string().trim().min(3).max(80),
  subject: z.string().trim().min(2).max(40),
  description: z.string().trim().min(8).max(240),
  narrative: z.string().trim().max(400).default(""),
  classroomId: z.string().trim().min(1),
  xpReward: z.coerce.number().int().min(20).max(500),
  status: z.nativeEnum(MissionStatus),
  challenges: z.array(missionChallengeDraftSchema).min(1).max(8),
});

export type MissionDraftInput = z.infer<typeof missionDraftSchema>;

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

async function getTeacherContext(userId: string) {
  const teacherProfile = await prisma.teacherProfile.findUnique({
    where: { userId },
    include: {
      classrooms: {
        select: { id: true, schoolId: true },
      },
    },
  });

  if (!teacherProfile) {
    throw new Error("Teacher profile not found.");
  }

  return teacherProfile;
}

export async function createMissionForTeacher(userId: string, rawDraft: MissionDraftInput) {
  const draft = missionDraftSchema.parse(rawDraft);
  const teacherProfile = await getTeacherContext(userId);
  const classroom = teacherProfile.classrooms.find((item) => item.id === draft.classroomId);

  if (!classroom) {
    throw new Error("Classroom not found for teacher.");
  }

  const baseSlug = slugify(draft.title);
  const existingCount = await prisma.mission.count({
    where: {
      slug: {
        startsWith: baseSlug,
      },
    },
  });
  const slug = existingCount ? `${baseSlug}-${existingCount + 1}` : baseSlug;

  return prisma.mission.create({
    data: {
      title: draft.title,
      slug,
      subject: draft.subject,
      description: draft.description,
      narrative: draft.narrative,
      status: draft.status,
      xpReward: draft.xpReward,
      schoolId: classroom.schoolId,
      classroomId: classroom.id,
      teacherProfileId: teacherProfile.id,
      challenges: {
        create: draft.challenges.map((challenge, index) => ({
          title: challenge.title,
          prompt: challenge.prompt,
          type: challenge.type,
          options: challenge.options,
          correctAnswer: challenge.correctAnswer,
          explanation: challenge.explanation,
          xpReward: challenge.xpReward,
          rewardCoins: challenge.rewardCoins,
          orderIndex: index + 1,
        })),
      },
    },
  });
}
