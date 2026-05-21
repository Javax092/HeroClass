"use server";

import { ChallengeType, MissionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { createMissionForTeacher } from "@/lib/mission-service";

const challengeFieldSchema = z.object({
  title: z.string().trim().min(1),
  prompt: z.string().trim().min(1),
  type: z.nativeEnum(ChallengeType),
  xpReward: z.coerce.number().int().min(5).max(300),
});

const missionSchema = z.object({
  title: z.string().trim().min(3).max(80),
  subject: z.string().trim().min(2).max(40),
  description: z.string().trim().min(8).max(240),
  narrative: z.string().trim().max(400).default(""),
  classroomId: z.string().trim().min(1),
  xpReward: z.coerce.number().int().min(20).max(500),
  status: z.nativeEnum(MissionStatus),
});

function getStringField(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function createMissionAction(formData: FormData) {
  const session = await requireSession("TEACHER");

  const missionFields = missionSchema.parse({
    title: getStringField(formData, "title"),
    subject: getStringField(formData, "subject"),
    description: getStringField(formData, "description"),
    narrative: getStringField(formData, "narrative"),
    classroomId: getStringField(formData, "classroomId"),
    xpReward: formData.get("xpReward"),
    status: getStringField(formData, "status"),
  });

  const challenges = [1, 2, 3]
    .map((index) => {
      const rawTitle = String(formData.get(`challengeTitle${index}`) ?? "").trim();
      const rawPrompt = String(formData.get(`challengePrompt${index}`) ?? "").trim();
      const rawType = String(formData.get(`challengeType${index}`) ?? "");
      const rawReward = formData.get(`challengeReward${index}`);

      if (!rawTitle || !rawPrompt) {
        return null;
      }

      return challengeFieldSchema.parse({
        title: rawTitle,
        prompt: rawPrompt,
        type: rawType,
        xpReward: rawReward,
      });
    })
    .filter((challenge): challenge is z.infer<typeof challengeFieldSchema> => challenge !== null);

  if (!challenges.length) {
    throw new Error("At least one challenge is required.");
  }

  await createMissionForTeacher(session.userId, {
    ...missionFields,
    narrative: missionFields.narrative,
    challenges: challenges.map((challenge) => ({
      ...challenge,
      rewardCoins: 0,
    })),
  });

  revalidatePath("/teacher");
  revalidatePath("/teacher/classrooms");
  revalidatePath("/teacher/missions");
  revalidatePath("/teacher/reports");
  redirect("/teacher/missions?created=1");
}
