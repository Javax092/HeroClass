import { NextResponse } from "next/server";
import { z } from "zod";
import { maybeGenerateSupportExplanation } from "@/lib/adaptive-explanations";
import { getSession } from "@/lib/auth";
import { processChallengeSubmission } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

const submitSchema = z.object({
  answer: z.string().min(1),
  responseTimeMs: z.number().int().min(0).max(600000).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ challengeId: string }> },
) {
  const session = await getSession();

  if (!session || session.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { challengeId } = await params;
  const payload = submitSchema.safeParse(await request.json());

  if (!payload.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  try {
    const result = await prisma.$transaction((tx) =>
      processChallengeSubmission(tx, {
        userId: session.userId,
        studentProfileId: student.id,
        challengeId,
        answer: payload.data.answer,
        responseTimeMs: payload.data.responseTimeMs,
      }),
    );

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        mission: true,
      },
    });

    const alternativeExplanation =
      result.adaptation?.masteryBand === "RISK" && result.explanation && challenge
        ? await maybeGenerateSupportExplanation({
            subject: challenge.mission.subject,
            topic: challenge.topic,
            originalExplanation: result.explanation,
          })
        : null;

    return NextResponse.json({
      ok: true,
      ...result,
      alternativeExplanation,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to process challenge.",
      },
      { status: 400 },
    );
  }
}
