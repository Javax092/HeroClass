import { BrainCircuit, Coins, ShieldPlus, Zap } from "lucide-react";
import { ChallengePlayer } from "@/components/challenge-player";
import { getSession } from "@/lib/auth";
import { getStudentChallenge } from "@/lib/student-data";

export default async function StudentChallengePage({
  params,
}: {
  params: Promise<{ challengeId: string }>;
}) {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const { challengeId } = await params;
  const data = await getStudentChallenge(session.userId, challengeId);

  return (
    <div className="space-y-5">
      <section className="panel-dark quest-grid p-6 text-white">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="tiny-label text-white/42">
                fase {data.challenge.orderIndex}
              </div>
              <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em]">{data.challenge.title}</h1>
              <p className="mt-3 text-sm leading-7 text-white/68">{data.mission.narrative}</p>
            </div>
            <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold">{data.student.codename}</div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "XP", value: data.challenge.xpReward, icon: Zap },
              { label: "Coins", value: data.challenge.rewardCoins, icon: Coins },
              { label: "Energia", value: data.student.energy, icon: ShieldPlus },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="card-lift rounded-[24px] border border-white/8 bg-white/8 p-4">
                <Icon className="h-5 w-5 text-sun" />
                <div className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-white/48">{label}</div>
                <div className="mt-1 text-2xl font-black">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-white/42">
          <BrainCircuit className="h-4 w-4 text-sky" />
          desafio ativo
        </div>
        {data.challenge.topicInsight ? (
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-sky/18 bg-sky/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-sky">
              {data.challenge.topic}
            </span>
            <span className="rounded-full border border-sun/18 bg-sun/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-sun">
              dificuldade {data.challenge.topicInsight.currentDifficulty}
            </span>
            <span className="rounded-full border border-mint/18 bg-mint/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-mint">
              {data.challenge.topicInsight.masteryBand.toLowerCase()}
            </span>
          </div>
        ) : null}
        <h2 className="font-display text-4xl font-black text-white">{data.challenge.prompt}</h2>
        <p className="mt-3 text-sm leading-7 text-white/64">Escolha a melhor rota para manter a missão avançando.</p>

        {data.challenge.supportMode === "support" ? (
          <div className="mt-4 rounded-[22px] border border-sky/16 bg-sky/8 px-4 py-4 text-sm leading-7 text-white/66">
            O sistema percebeu que este tema pede um passo menor. Esta fase está temporariamente mais leve para consolidar a base.
          </div>
        ) : null}

        {data.challenge.supportMode === "mastery" ? (
          <div className="mt-4 rounded-[22px] border border-sun/16 bg-sun/8 px-4 py-4 text-sm leading-7 text-white/66">
            Bom domínio detectado neste tema. O ritmo pode subir e desafios bônus podem aparecer.
          </div>
        ) : null}

        <div className="mt-6">
          <ChallengePlayer challenge={data.challenge} />
        </div>

        {data.challenge.adaptiveChildren.length ? (
          <div className="mt-6 grid gap-3">
            {data.challenge.adaptiveChildren.map((child) => (
              <div key={child.id} className="rounded-[24px] border border-white/8 bg-white/5 px-4 py-4 text-sm text-white/68">
                {child.kind === "REINFORCEMENT" ? "Reforço liberado" : "Bônus liberado"}: {child.title}
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
