import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { completeReviewRecovery } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ challengeId: string }> },
) {
  const session = await getSession();

  if (!session || session.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { challengeId } = await params;
  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  try {
    const result = await prisma.$transaction((tx) =>
      completeReviewRecovery(tx, {
        studentProfileId: student.id,
        challengeId,
      }),
    );

    return NextResponse.json({
      ok: true,
      ...result,
      message: result.alreadyReviewed
        ? "Revisão já concluída."
        : `Revisão finalizada. +${result.recovered} energia restaurada.`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to complete review.",
      },
      { status: 400 },
    );
  }
}
