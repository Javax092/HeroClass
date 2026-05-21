import { AlertTriangle, Flag, Layers3, Trophy, Users } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getTeacherWorkspace } from "@/lib/teacher-data";

const statCards = [
  {
    key: "totalStudents",
    label: "Total de alunos",
    detail: "base ativa",
    icon: Users,
    tone: "bg-[#eaf8ff] text-sky",
  },
  {
    key: "activeMissions",
    label: "Missões ativas",
    detail: "jornadas publicadas",
    icon: Flag,
    tone: "bg-[#fff4df] text-[#d48a00]",
  },
  {
    key: "averageProgress",
    label: "Média de progresso",
    detail: "ritmo da turma",
    icon: Layers3,
    tone: "bg-[#eafbf0] text-[#15a06b]",
  },
  {
    key: "strugglingStudents",
    label: "Alunos com dificuldade",
    detail: "pedem intervenção",
    icon: AlertTriangle,
    tone: "bg-[#fff0ed] text-coral",
  },
] as const;

export default async function TeacherPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getTeacherWorkspace(session.userId);
  const featuredMission = workspace.missions[0];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ key, label, detail, icon: Icon, tone }) => {
          const value =
            key === "averageProgress"
              ? `${workspace.summary.averageProgress}%`
              : workspace.summary[key].toString();

          return (
            <article key={label} className="panel card-lift group p-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-[20px] ${tone}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="mt-5 text-4xl font-black text-white">{value}</div>
              <div className="mt-2 font-semibold text-white">{label}</div>
              <div className="mt-1 text-sm text-white/58">{detail}</div>
            </article>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
        <article className="panel-dark overflow-hidden p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="tiny-label text-white/42">
                Missão foco
              </p>
              <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-white">
                {featuredMission?.title ?? "Nenhuma missão publicada"}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/68">
                {featuredMission?.description ??
                  "Crie a primeira missão para liberar o fluxo de acompanhamento da turma."}
              </p>
            </div>
            <div className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-sun">
              {featuredMission?.subject ?? "Pronta para lançar"}
            </div>
          </div>

          {featuredMission ? (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                ["Turma", featuredMission.classroomName],
                ["Desafios", String(featuredMission.challengeCount)],
                ["Conclusão média", `${featuredMission.averageProgress}%`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[24px] border border-white/8 bg-white/10 p-4">
                  <div className="text-sm font-semibold text-white/52">{label}</div>
                  <div className="mt-2 text-2xl font-black text-white">{value}</div>
                </div>
              ))}
            </div>
          ) : null}

          {featuredMission?.challenges.length ? (
            <div className="mt-6 space-y-3">
              {featuredMission.challenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className="rounded-[24px] border border-white/10 bg-white/10 px-4 py-4 transition hover:bg-white/14"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-white">{challenge.title}</div>
                      <div className="mt-1 text-sm text-white/60">{challenge.prompt}</div>
                    </div>
                    <div className="text-right">
                      <div className="tiny-label text-white/38">
                        {challenge.type}
                      </div>
                      <div className="mt-2 text-sm font-semibold text-sun">+{challenge.xpReward} XP</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </article>

        <article className="panel-sky p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="tiny-label text-ink/42">
                Ranking da turma
              </p>
              <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-ink">Top energia</h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff5df] text-[#d88b00]">
              <Trophy className="h-6 w-6" />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {workspace.ranking.map((student, index) => (
              <div key={student.studentId} className="rounded-[26px] border border-white/8 bg-white/8 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-sm font-black text-white">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{student.codename}</div>
                        <div className="text-sm text-white/55">{student.name}</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-white">{student.totalXP} XP</div>
                    <div className="text-sm text-white/55">level {student.level}</div>
                  </div>
                </div>
                <div className="mt-4">
                  <ProgressBar value={student.averageProgress} tone="sun" />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
        <article className="panel-warm p-6">
          <p className="tiny-label text-ink/42">
            Radar de dificuldade
          </p>
          <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-ink">Quem pede intervenção</h2>

          <div className="mt-6 space-y-3">
            {workspace.reports.lowPerformanceStudents.length ? (
              workspace.reports.lowPerformanceStudents.map((student) => (
                <div key={student.studentId} className="rounded-[24px] border border-white/8 bg-white/8 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-white">{student.codename}</div>
                      <div className="text-sm text-white/55">{student.classroomName}</div>
                    </div>
                    <div className="rounded-full bg-coral/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.24em] text-coral">
                      {student.riskLevel === "high" ? "atenção alta" : "atenção média"}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-white/60">
                    <span>Progresso médio {student.averageProgress}%</span>
                    <span>{student.totalXP} XP</span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar value={student.averageProgress} tone="coral" />
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[24px] border border-mint/16 bg-mint/10 p-5 text-sm font-medium text-mint">
                Nenhum aluno em faixa crítica agora.
              </div>
            )}
          </div>
        </article>

        <article className="panel p-6">
          <p className="tiny-label text-ink/42">
            Panorama por turma
          </p>
          <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-ink">Leitura em 10 segundos</h2>

          <div className="mt-6 space-y-4">
            {workspace.classrooms.map((classroom) => (
              <div key={classroom.id} className="rounded-[24px] border border-white/8 bg-white/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-display text-2xl font-black text-white">{classroom.name}</div>
                    <div className="text-sm text-white/58">
                      {classroom.grade} • {classroom.studentCount} alunos • {classroom.activeMissionCount} missões ativas
                    </div>
                  </div>
                  <div className="rounded-full bg-white/8 px-4 py-2 text-sm font-bold text-white">
                    {classroom.averageProgress}% avg
                  </div>
                </div>
                <div className="mt-4">
                  <ProgressBar value={classroom.averageProgress} tone="mint" />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
