import { Coins, Flame, LogOut, ShieldPlus, Stars, Zap } from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import { StudentNav } from "@/components/student-nav";

type StudentShellProps = {
  session: SessionPayload;
  player: {
    codename: string;
    level: number;
    levelTitle: string;
    totalXP: number;
    energy: number;
    coins: number;
  };
  children: React.ReactNode;
};

export function StudentShell({ session, player, children }: StudentShellProps) {
  return (
    <main className="min-h-screen px-3 pb-28 pt-3 sm:px-6 md:pb-8">
      <div className="glass-orb ambient-shift left-[-4rem] top-24 h-52 w-52 bg-sky/15" />
      <div className="glass-orb ambient-shift right-[-5rem] top-16 h-64 w-64 bg-[#7e5fff]/15" />
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="panel-dark quest-grid relative overflow-hidden p-5 text-white sm:p-6">
          <div className="absolute inset-y-0 right-0 hidden w-56 bg-[radial-gradient(circle_at_top,rgba(255,204,92,.24),transparent_46%),radial-gradient(circle_at_bottom,rgba(94,200,255,.18),transparent_44%)] md:block" />
          <div className="absolute left-[-2rem] top-[-2rem] h-28 w-28 rounded-full bg-sky/12 blur-3xl" />
          <div className="absolute bottom-[-2rem] right-10 h-32 w-32 rounded-full bg-[#6d5cff]/16 blur-3xl" />
          <div className="relative flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="tiny-label">player zone</div>
                <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em] sm:text-5xl">{player.codename}</h1>
                <p className="mt-2 text-sm text-white/62">
                  {session.name} em modo aventura educativa • {player.levelTitle}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="stat-chip">
                    <Stars className="h-4 w-4 text-sun" />
                    level {player.level}
                  </span>
                  <span className="stat-chip">
                    <Flame className="h-4 w-4 text-coral" />
                    trilha ativa
                  </span>
                </div>
              </div>
              <form action="/api/auth/logout" method="post">
                <button
                  type="submit"
                  className="button-secondary px-4 py-2 text-sm"
                >
                  <LogOut className="mr-2 inline h-4 w-4" />
                  Sair
                </button>
              </form>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Level", value: player.level, icon: Zap, tone: "text-sun" },
                { label: "XP", value: player.totalXP, icon: Flame, tone: "text-[#ff9968]" },
                { label: "Energia", value: player.energy, icon: ShieldPlus, tone: "text-mint" },
                { label: "Moedas", value: player.coins, icon: Coins, tone: "text-sky" },
              ].map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="card-lift rounded-[28px] border border-white/10 bg-white/8 p-4 backdrop-blur">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 ${tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-white/48">{label}</div>
                  <div className="mt-1 text-2xl font-black text-white">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        {children}
      </div>

      <StudentNav />
    </main>
  );
}
