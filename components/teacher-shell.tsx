import { Crown, LogOut, Sparkles } from "lucide-react";
import { TeacherNav } from "@/components/teacher-nav";
import type { SessionPayload } from "@/lib/auth";

type TeacherShellProps = {
  session: SessionPayload;
  children: React.ReactNode;
};

export function TeacherShell({ session, children }: TeacherShellProps) {
  return (
    <main className="min-h-screen px-4 py-4 sm:px-6">
      <div className="glass-orb ambient-shift left-[-5rem] top-16 h-60 w-60 bg-sky/12" />
      <div className="glass-orb ambient-shift right-[-3rem] top-20 h-52 w-52 bg-[#7b63ff]/14" />
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="panel-dark quest-grid relative overflow-hidden p-6">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-sun/10 blur-3xl" />
          <div className="absolute bottom-0 left-24 h-32 w-32 rounded-full bg-sky/10 blur-3xl" />
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="space-y-3">
              <div className="pill">
                <Crown className="h-4 w-4 text-sun" />
                Teacher control room
              </div>
              <div>
                <h1 className="font-display text-4xl font-black tracking-[-0.05em] text-white sm:text-5xl">
                  HeroClass Command
                </h1>
                <p className="mt-2 text-base text-white/68">
                  {session.name} coordena missões, observa sinais da turma e
                  ajusta o ritmo em tempo real.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <span className="pill">
                <Sparkles className="h-4 w-4 text-sky" />
                visão instantânea
              </span>
              <form action="/api/auth/logout" method="post">
                <button type="submit" className="button-secondary">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </button>
              </form>
            </div>
          </div>
        </header>

        <TeacherNav />

        {children}
      </div>
    </main>
  );
}
