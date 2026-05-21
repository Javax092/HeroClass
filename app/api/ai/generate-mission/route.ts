import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { aiMissionRequestSchema, generateMissionDraft } from "@/lib/ai-mission";

export async function POST(request: Request) {
  const session = await getSession();

  if (!session || session.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawBody = await request.json();
  const parsed = aiMissionRequestSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
  }

  const result = await generateMissionDraft(parsed.data);

  return NextResponse.json({
    ok: true,
    source: result.source,
    mission: {
      ...result.draft,
      phases: result.draft.challenges.map((challenge, index) => ({
        orderIndex: index + 1,
        title: challenge.title,
      })),
    },
  });
}
