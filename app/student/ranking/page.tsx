import { Crown, Medal, Trophy } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getStudentWorkspace } from "@/lib/student-data";

export default async function StudentRankingPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getStudentWorkspace(session.userId);

  return (
    <div className="space-y-5">
      <section className="panel-dark quest-grid p-6 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="tiny-label text-white/42">class ranking</div>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em]">{workspace.classroom.name}</h1>
            <p className="mt-2 text-sm text-white/66">Suba no ranking sem perder consistência.</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-sun">
            <Trophy className="h-7 w-7" />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        {workspace.ranking.map((player) => (
          <article
            key={player.id}
            className={`rounded-[32px] border p-5 shadow-glow ${
              player.isCurrentPlayer
                ? "border-sun/18 bg-[linear-gradient(180deg,rgba(255,204,92,.14),rgba(255,204,92,.05)),linear-gradient(180deg,#1f170a,#17120c)]"
                : "border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03)),linear-gradient(180deg,#0d1b32,#091421)]"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071827] text-white shadow-[0_14px_24px_rgba(7,24,39,.18)]">
                  {player.rank === 1 ? <Crown className="h-5 w-5 text-sun" /> : <Medal className="h-5 w-5" />}
                </div>
                <div>
                  <div className="font-display text-2xl font-black text-white">
                    #{player.rank} {player.codename}
                  </div>
                  <div className="text-sm text-white/56">{player.name}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-white">{player.totalXP} XP</div>
                <div className="text-sm text-white/56">level {player.level}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-white/58">
              <span>Progressão média</span>
              <span>{player.averageProgress}%</span>
            </div>
            <div className="mt-2">
              <ProgressBar value={player.averageProgress} tone={player.isCurrentPlayer ? "sun" : "sky"} />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
