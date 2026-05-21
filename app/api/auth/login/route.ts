import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { signSession } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/auth-config";
import { prisma } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["teacher", "student"]).optional(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Credenciais inválidas." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user) {
    return NextResponse.json({ error: "Acesso não permitido." }, { status: 401 });
  }

  const expectedRole = parsed.data.role === "student" ? "STUDENT" : "TEACHER";

  if (user.role !== expectedRole) {
    return NextResponse.json(
      {
        error:
          expectedRole === "STUDENT"
            ? "Este acesso é exclusivo para alunos."
            : "Este acesso é exclusivo para professores.",
      },
      { status: 403 },
    );
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!passwordMatches) {
    return NextResponse.json({ error: "Email ou senha incorretos." }, { status: 401 });
  }

  const token = await signSession({
    userId: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({
    ok: true,
    redirectTo: user.role === "STUDENT" ? "/student" : "/teacher",
  });
}
