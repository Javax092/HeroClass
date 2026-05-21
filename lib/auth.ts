import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, type AppRole } from "@/lib/auth-config";
import { signJwt, verifyJwt } from "@/lib/jwt";

export type SessionPayload = {
  userId: string;
  role: AppRole;
  name: string;
  email: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return secret;
}

export async function signSession(payload: SessionPayload) {
  return signJwt(payload, getJwtSecret(), 60 * 60 * 24 * 7);
}

export async function verifySession(token: string) {
  return verifyJwt<SessionPayload>(token, getJwtSecret());
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  try {
    return await verifySession(token);
  } catch {
    return null;
  }
}

export async function requireSession(role?: AppRole) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (role && session.role !== role) {
    redirect(session.role === "TEACHER" ? "/teacher" : "/student");
  }

  return session;
}
