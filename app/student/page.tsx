import Link from "next/link";
import { ArrowRight, Coins, Flag, Flame, ShieldPlus, Sparkles, Swords, Target, Trophy, Zap } from "lucide-react";
import { MissionMap } from "@/components/mission-map";
import { ProgressBar } from "@/components/progress-bar";
import { StudentAvatar } from "@/components/student-avatar";
import { getSession } from "@/lib/auth";
import { getStudentWorkspace } from "@/lib/student-data";

export default async function StudentPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getStudentWorkspace(session.userId);

  return (
    <div className="space-y-5">
      <section className="panel relative overflow-hidden p-5 sm:p-6">
        <div className="absolute left-[-2rem] top-[-2rem] h-28 w-28 rounded-full bg-sky/10 blur-3xl" />
        <div className="absolute right-6 top-4 h-32 w-32 rounded-full bg-[#7b63ff]/12 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <StudentAvatar codename={workspace.profile.codename} seed={workspace.profile.avatarSeed} />
          <div className="min-w-0">
            <div className="tiny-label">avatar online</div>
            <h2 className="mt-2 truncate font-display text-4xl font-black tracking-[-0.05em] text-white">{workspace.profile.codename}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="xp-badge">
                level {workspace.profile.level} • {workspace.profile.levelTitle}
              </span>
              <span className="stat-chip border-sky/20 bg-sky/10 text-sky">
                {workspace.classroom.name}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "XP", value: workspace.profile.totalXP, icon: Zap, tone: "bg-[#edf8ff] text-sky" },
            { label: "Energia", value: workspace.profile.energy, icon: ShieldPlus, tone: "bg-[#eefcf4] text-[#157b54]" },
            { label: "Moedas", value: workspace.profile.coins, icon: Coins, tone: "bg-[#fff4df] text-[#b57900]" },
            { label: "Streak", value: `${workspace.profile.streakDays}d`, icon: Flame, tone: "bg-[#fff0ed] text-coral" },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="card-lift rounded-[28px] border border-white/8 bg-white/5 p-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone} bg-opacity-100`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-white/42">{label}</div>
              <div className="mt-1 text-2xl font-black text-white">{value}</div>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-sm text-white/58">
            <span>Barra de XP</span>
            <span>{workspace.profile.levelProgressPercent}% para o próximo nível</span>
          </div>
          <ProgressBar value={workspace.profile.levelProgressPercent} tone="sun" />
        </div>
      </section>

      <section className="panel-dark quest-grid overflow-hidden p-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="tiny-label text-white/40">progresso semanal</div>
            <h2 className="mt-2 font-display text-4xl font-black">{workspace.weekly.progressPercent}%</h2>
            <p className="mt-2 text-sm text-white/66">
              {workspace.weekly.weeklyXP} XP de {workspace.weekly.weeklyGoal} XP da meta.
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-sun">
            <Sparkles className="h-7 w-7" />
          </div>
        </div>
        <div className="mt-5">
          <ProgressBar value={workspace.weekly.progressPercent} tone="sun" />
        </div>
      </section>

      {workspace.activeMission ? (
        <section className="panel relative overflow-hidden p-5 sm:p-6">
          <div className="absolute right-[-2rem] top-[-2rem] h-28 w-28 rounded-full bg-sun/10 blur-3xl" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="tiny-label">missão ativa</div>
              <h2 className="mt-2 font-display text-4xl font-black tracking-[-0.05em] text-white">{workspace.activeMission.title}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/64">{workspace.activeMission.narrative}</p>
            </div>
            <div className="rounded-full border border-mint/20 bg-mint/10 px-4 py-2 text-sm font-bold text-mint">
              {workspace.activeMission.progressPercent}%
            </div>
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
            <div>
              <ProgressBar value={workspace.activeMission.progressPercent} tone="mint" />
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[24px] border border-white/8 bg-white/5 p-4">
                  <div className="tiny-label">desafio atual</div>
                  <div className="mt-2 text-2xl font-black text-white">
                    {workspace.activeMission.completedChallenges + 1}/{workspace.activeMission.challengeCount}
                  </div>
                </div>
                <div className="rounded-[24px] border border-sun/12 bg-sun/8 p-4">
                  <div className="tiny-label">recompensa viva</div>
                  <div className="mt-2 flex items-center gap-2 text-2xl font-black text-white">
                    <Coins className="h-5 w-5 text-sun" />
                    {workspace.activeMission.rewards.coins}
                  </div>
                </div>
                <div className="rounded-[24px] border border-mint/12 bg-mint/8 p-4">
                  <div className="tiny-label">foco do dia</div>
                  <div className="mt-2 flex items-center gap-2 text-2xl font-black text-white">
                    <Target className="h-5 w-5 text-mint" />
                    Jogar
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(94,200,255,.14),rgba(123,99,255,.08))] p-5">
              <div className="tiny-label">aventura atual</div>
              <div className="mt-3 font-display text-3xl font-black text-white">Continuar missão</div>
              <p className="mt-3 text-sm leading-7 text-white/64">
                Entre direto no próximo checkpoint e mantenha o combo de progresso ativo.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/student/missions/${workspace.activeMission.id}`} className="button-primary">
                  Continuar missão
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                {workspace.activeMission.currentChallengeId ? (
                  <Link href={`/student/challenges/${workspace.activeMission.currentChallengeId}`} className="button-secondary">
                    Jogar agora
                    <Swords className="ml-2 h-4 w-4" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="panel-warm p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="tiny-label">missão ativa</div>
              <h2 className="mt-2 font-display text-4xl font-black text-white">Aguardando nova aventura</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/64">
                Seu professor ainda não liberou uma missão.
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-sun">
              <Flag className="h-7 w-7" />
            </div>
          </div>
        </section>
      )}

      <section className="panel p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="tiny-label">mapa de missões</div>
            <h2 className="mt-1 font-display text-3xl font-black text-white">Seu caminho</h2>
          </div>
          <Link href="/student/missions" className="button-secondary">
            Abrir mapa
          </Link>
        </div>
        {workspace.missions.length ? (
          <MissionMap missions={workspace.missions.slice(0, 3)} activeMissionId={workspace.activeMission?.id} />
        ) : (
          <div className="rounded-[28px] border border-dashed border-white/12 bg-white/4 px-5 py-8 text-center">
            <div className="font-display text-3xl font-black text-white">Mapa em preparação</div>
            <p className="mt-3 text-sm leading-7 text-white/60">Seu professor ainda não liberou uma missão.</p>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/student/ranking" className="panel-warm card-lift p-5">
          <Trophy className="h-7 w-7 text-sun" />
          <div className="mt-4 font-display text-3xl font-black text-white">Ranking</div>
          <div className="mt-2 text-sm leading-7 text-white/62">Veja sua posição e pressione o top 3.</div>
        </Link>
        <Link href="/student/inventory" className="panel-sky card-lift p-5">
          <Sparkles className="h-7 w-7 text-sky" />
          <div className="mt-4 font-display text-3xl font-black text-white">Inventário</div>
          <div className="mt-2 text-sm leading-7 text-white/62">Badges, skins e mascotes liberados na jornada.</div>
        </Link>
      </section>

      {workspace.achievements.length ? (
        <section className="panel p-5">
          <div className="tiny-label">conquistas</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {workspace.achievements.slice(0, 4).map((achievement) => (
              <div key={achievement.id} className="rounded-[26px] border border-sun/14 bg-sun/8 px-4 py-4">
                <div className="font-semibold text-white">{achievement.name}</div>
                <div className="mt-1 text-sm text-white/60">{achievement.description}</div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
