import { LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { formatRole } from "@/lib/format";
import type { SessionPayload } from "@/lib/auth";

type DashboardShellProps = {
  session: SessionPayload;
  title: string;
  eyebrow: string;
  children: React.ReactNode;
};

export function DashboardShell({
  session,
  title,
  eyebrow,
  children,
}: DashboardShellProps) {
  return (
    <main className="min-h-screen px-4 py-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="panel flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl font-black text-ink">{title}</h1>
            <p className="mt-2 text-sm text-ink/65">
              {session.name} • {formatRole(session.role)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <span className="pill">
              <ShieldCheck className="h-4 w-4 text-mint" />
              Sessão protegida
            </span>
            <span className="pill">
              <Sparkles className="h-4 w-4 text-sun" />
              XP em tempo real
            </span>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="button-secondary">
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </button>
            </form>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
