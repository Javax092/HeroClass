import { AlertTriangle, BrainCircuit, Crosshair, Sparkles } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getTeacherWorkspace } from "@/lib/teacher-data";

export default async function TeacherReportsPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getTeacherWorkspace(session.userId);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-3">
        <article className="panel p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0ed] text-coral">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="mt-5 text-4xl font-black text-ink">{workspace.reports.lowPerformanceStudents.length}</div>
          <div className="mt-2 font-semibold text-ink">Alunos em baixa</div>
          <div className="mt-1 text-sm text-ink/58">grupo que pede reforço imediato</div>
        </article>

        <article className="panel p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff6de] text-[#be7b00]">
            <Crosshair className="h-6 w-6" />
          </div>
          <div className="mt-5 text-4xl font-black text-ink">
            {workspace.reports.challengeInsights[0]?.estimatedErrorRate ?? 0}%
          </div>
          <div className="mt-2 font-semibold text-ink">Maior taxa de erro</div>
          <div className="mt-1 text-sm text-ink/58">estimativa pelo ponto de queda da missão</div>
        </article>

        <article className="panel p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ecf9ff] text-sky">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div className="mt-5 text-4xl font-black text-ink">{workspace.reports.recommendations.length}</div>
          <div className="mt-2 font-semibold text-ink">Ações sugeridas</div>
          <div className="mt-1 text-sm text-ink/58">prioridades pedagógicas rápidas</div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[.92fr_1.08fr]">
        <article className="panel p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
                Baixo desempenho
              </p>
              <h2 className="mt-2 font-display text-3xl font-black text-ink">Radar individual</h2>
            </div>
            <div className="pill">
              <Sparkles className="h-4 w-4 text-sun" />
              foco imediato
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {workspace.reports.lowPerformanceStudents.map((student) => (
              <div key={student.studentId} className="rounded-[24px] bg-[#fbfdff] p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-ink">{student.codename}</div>
                    <div className="text-sm text-ink/55">
                      {student.classroomName} • {student.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-ink">{student.averageProgress}%</div>
                    <div className="text-sm text-ink/55">{student.totalXP} XP</div>
                  </div>
                </div>
                {student.difficultyTopic ? (
                  <div className="mt-3 rounded-full bg-[#fff5df] px-3 py-2 text-xs font-bold uppercase tracking-[0.22em] text-[#b67d00]">
                    tópico crítico: {student.difficultyTopic}
                  </div>
                ) : null}
                <div className="mt-4">
                  <ProgressBar value={student.averageProgress} tone="coral" />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="space-y-4">
          <div className="panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
              Desafios com maior erro
            </p>
            <h2 className="mt-2 font-display text-3xl font-black text-ink">Onde a turma trava</h2>

            <div className="mt-6 space-y-4">
              {workspace.reports.challengeInsights.map((challenge) => (
                <div key={challenge.id} className="rounded-[24px] border border-ink/10 bg-white/85 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-ink">{challenge.title}</div>
                      <div className="mt-1 text-sm text-ink/55">{challenge.missionTitle}</div>
                    </div>
                    <div className="rounded-full bg-[#fff3e2] px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#bf7d00]">
                      {challenge.estimatedErrorRate}% erro
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-ink/58">
                    <span>{challenge.reached}/{challenge.assigned} chegaram ao checkpoint</span>
                    <span>{challenge.type.toLowerCase()}</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={challenge.estimatedErrorRate} tone="sun" />
                  </div>
                  <div className="mt-3 text-sm text-ink/56">{challenge.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
              Tópicos mais difíceis
            </p>
            <h2 className="mt-2 font-display text-3xl font-black text-ink">Onde reforçar</h2>

            <div className="mt-6 space-y-4">
              {workspace.reports.topicInsights.map((topic) => (
                <div key={`${topic.subject}-${topic.topic}`} className="rounded-[24px] border border-ink/10 bg-white/85 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-ink">{topic.topic}</div>
                      <div className="mt-1 text-sm text-ink/55">{topic.subject}</div>
                    </div>
                    <div className="rounded-full bg-[#fff3e2] px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#bf7d00]">
                      {topic.accuracyRate}% acerto
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-ink/58">
                    <span>{topic.riskStudents} alunos em risco</span>
                    <span>
                      {topic.averageResponseMs ? `${Math.round(topic.averageResponseMs / 1000)}s méd.` : "sem tempo"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={topic.accuracyRate} tone="sun" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
              Recomendações pedagógicas
            </p>
            <h2 className="mt-2 font-display text-3xl font-black text-ink">Próximo ajuste</h2>

            <div className="mt-6 space-y-3">
              {workspace.reports.recommendations.map((item) => (
                <div key={item.title} className="rounded-[24px] bg-[#f3fbff] p-4">
                  <div className="font-semibold text-ink">{item.title}</div>
                  <div className="mt-2 text-sm leading-7 text-ink/63">{item.text}</div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
