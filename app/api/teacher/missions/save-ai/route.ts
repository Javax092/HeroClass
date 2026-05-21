import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createMissionForTeacher, missionDraftSchema } from "@/lib/mission-service";

export async function POST(request: Request) {
  const session = await getSession();

  if (!session || session.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawBody = await request.json();
  const parsed = missionDraftSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados da missão inválidos." }, { status: 400 });
  }

  try {
    const mission = await createMissionForTeacher(session.userId, parsed.data);
    revalidatePath("/teacher");
    revalidatePath("/teacher/classrooms");
    revalidatePath("/teacher/missions");
    revalidatePath("/teacher/reports");

    return NextResponse.json({
      ok: true,
      missionId: mission.id,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Não foi possível salvar a missão.",
      },
      { status: 400 },
    );
  }
}
