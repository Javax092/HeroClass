import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { unlockRewardWithCoins } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ rewardId: string }> },
) {
  const session = await getSession();

  if (!session || session.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { rewardId } = await params;
  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.userId },
    select: { id: true },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  try {
    const result = await prisma.$transaction((tx) =>
      unlockRewardWithCoins(tx, {
        studentProfileId: student.id,
        rewardCatalogId: rewardId,
      }),
    );

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to unlock reward.",
      },
      { status: 400 },
    );
  }
}
