import Link from "next/link";
import { ArrowRight, Coins, ScrollText, Swords, Zap } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getStudentMission } from "@/lib/student-data";

export default async function StudentMissionPage({
  params,
}: {
  params: Promise<{ missionId: string }>;
}) {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const { missionId } = await params;
  const data = await getStudentMission(session.userId, missionId);
  const nextChallenge = data.mission.challenges.find((item) => !item.completed) ?? data.mission.challenges[0];

  return (
    <div className="space-y-5">
      <section className="panel-dark quest-grid overflow-hidden p-6">
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.28em] text-white/42">{data.mission.subject}</div>
              <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em]">{data.mission.title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">{data.mission.narrative}</p>
            </div>
            <div className="rounded-full border border-mint/18 bg-mint/10 px-4 py-2 text-sm font-bold text-mint">{data.mission.progressPercent}%</div>
          </div>

          <div>
            <ProgressBar value={data.mission.progressPercent} tone="sun" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Fases", value: data.mission.challenges.length, icon: Swords },
              { label: "XP final", value: data.mission.xpReward, icon: Zap },
              {
                label: "Moedas",
                value: data.mission.challenges.reduce((sum, item) => sum + item.rewardCoins, 0),
                icon: Coins,
              },
              { label: "Stage", value: data.mission.currentStage, icon: ScrollText },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-[24px] border border-white/8 bg-white/8 p-4">
                <Icon className="h-5 w-5 text-sun" />
                <div className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-white/46">{label}</div>
                <div className="mt-1 text-2xl font-black">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        {data.mission.challenges.map((challenge) => (
          <article key={challenge.id} className="panel card-lift p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.24em] text-white/42">
                  fase {challenge.orderIndex}
                </div>
                <h2 className="mt-2 font-display text-3xl font-black text-white">{challenge.title}</h2>
                <p className="mt-3 text-sm leading-7 text-white/66">{challenge.prompt}</p>
              </div>
              <span
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] ${
                  challenge.completed
                    ? challenge.isCorrect
                      ? "bg-mint/10 text-mint"
                      : "bg-sun/10 text-sun"
                    : "bg-sky/10 text-sky"
                }`}
              >
                {challenge.completed ? (challenge.isCorrect ? "concluído" : "revisado") : "pronto"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="rounded-full border border-sky/16 bg-sky/10 px-4 py-2 text-sm font-bold text-sky">
                +{challenge.xpReward} XP
              </div>
              <div className="rounded-full border border-sun/16 bg-sun/10 px-4 py-2 text-sm font-bold text-sun">
                +{challenge.rewardCoins} moedas
              </div>
              <Link href={`/student/challenges/${challenge.id}`} className="button-primary">
                Jogar fase
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </section>

      {nextChallenge ? (
        <section className="panel-sky p-5 shadow-glow">
          <div className="text-xs font-bold uppercase tracking-[0.24em] text-white/60">próximo passo</div>
          <div className="mt-2 font-display text-3xl font-black text-white">{nextChallenge.title}</div>
          <Link href={`/student/challenges/${nextChallenge.id}`} className="button-primary mt-4">
            Entrar no desafio
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </section>
      ) : null}
    </div>
  );
}
