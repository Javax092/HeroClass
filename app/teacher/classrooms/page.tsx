import { GraduationCap, Signal, UserRound } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getTeacherWorkspace } from "@/lib/teacher-data";

export default async function TeacherClassroomsPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getTeacherWorkspace(session.userId);

  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden p-6 md:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,.14),transparent_28%),radial-gradient(circle_at_82%_10%,rgba(168,85,247,.12),transparent_26%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/30 to-transparent" />
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Turmas</p>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.04em] text-slate-50">
              Visão da sala, aluno por aluno
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              Monitore engajamento, risco e evolução de cada estudante em uma leitura clara e contínua.
            </p>
          </div>
          <div className="pill relative border-cyan-400/20 bg-slate-950/60 text-slate-200">
            <Signal className="h-4 w-4 text-sky" />
            leitura contínua do progresso
          </div>
        </div>
      </section>

      <section className="space-y-5">
        {workspace.classrooms.map((classroom) => (
          <article key={classroom.id} className="panel relative overflow-hidden border-white/10 bg-slate-950/70 p-6 shadow-2xl md:p-7">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,.12),transparent_24%),radial-gradient(circle_at_85%_0%,rgba(168,85,247,.1),transparent_22%)]" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" />
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-slate-900/90 text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,.12)]">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-black tracking-[-0.04em] text-slate-50">
                      {classroom.name}
                    </h2>
                    <p className="text-sm text-slate-300">
                      {classroom.grade} • {classroom.studentCount} alunos • {classroom.activeMissionCount} missões ativas
                    </p>
                  </div>
                </div>
              </div>
              <div className="relative rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-200">
                {classroom.averageProgress}% de progresso médio
              </div>
            </div>

            <div className="relative mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                <span>progresso da turma</span>
                <span>{classroom.averageProgress}%</span>
              </div>
              <ProgressBar value={classroom.averageProgress} tone="mint" />
            </div>

            <div className="relative mt-6 grid gap-3">
              {classroom.students.map((student) => (
                <div
                  key={student.id}
                  className="rounded-[28px] border border-white/10 bg-slate-900/80 p-4 shadow-[0_18px_40px_rgba(2,6,23,.28)] transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300/30 hover:bg-slate-900/90"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/90 text-slate-200">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-50">{student.codename}</div>
                        <div className="text-sm text-slate-300">
                          {student.name} • level {student.level} • {student.totalXP} XP
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">
                        streak {student.streakDays}d
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] ${
                          student.riskLevel === "high"
                            ? "border-rose-400/20 bg-rose-400/10 text-rose-200"
                            : student.riskLevel === "medium"
                              ? "border-amber-400/20 bg-amber-400/10 text-amber-200"
                              : "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                        }`}
                      >
                        {student.riskLevel === "high"
                          ? "atenção alta"
                          : student.riskLevel === "medium"
                            ? "atenção média"
                            : "fluxo bom"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                    <span>Progresso por aluno</span>
                    <span className="font-semibold text-slate-100">{student.averageProgress}%</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar
                      value={student.averageProgress}
                      tone={student.riskLevel === "high" ? "coral" : student.riskLevel === "medium" ? "sun" : "sky"}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
