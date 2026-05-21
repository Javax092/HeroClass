import Link from "next/link";
import { BookOpenText, Bot, CheckCircle2, PlusCircle, WandSparkles } from "lucide-react";
import { MissionCreateForm } from "@/components/mission-create-form";
import { ProgressBar } from "@/components/progress-bar";
import { getSession } from "@/lib/auth";
import { getTeacherWorkspace } from "@/lib/teacher-data";

type TeacherMissionsPageProps = {
  searchParams?: Promise<{
    created?: string;
  }>;
};

export default async function TeacherMissionsPage({ searchParams }: TeacherMissionsPageProps) {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const [workspace, params] = await Promise.all([
    getTeacherWorkspace(session.userId),
    searchParams ?? Promise.resolve({ created: undefined }),
  ]);

  return (
    <div className="space-y-6">
      {params.created === "1" ? (
        <div className="rounded-[28px] border border-[#b7f0cc] bg-[#edfff4] px-5 py-4 text-sm font-semibold text-[#176d44]">
          Missão criada e adicionada ao radar do professor.
        </div>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[1.08fr_.92fr]">
        <MissionCreateForm
          classrooms={workspace.classrooms.map((classroom) => ({
            id: classroom.id,
            name: classroom.name,
            grade: classroom.grade,
          }))}
        />

        <div className="space-y-4">
          <article className="panel p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
                  Geração assistida
                </p>
                <h2 className="mt-2 font-display text-3xl font-black text-ink">Criador com IA</h2>
                <p className="mt-3 text-sm leading-7 text-ink/66">
                  Digite o foco pedagógico, revise a missão gerada e publique quando estiver pronta.
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef9ff] text-sky">
                <Bot className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/teacher/missions/create-ai" className="button-primary">
                Abrir criador com IA
                <WandSparkles className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </article>

          <article className="panel p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
                  Missões ativas
                </p>
                <h2 className="mt-2 font-display text-3xl font-black text-ink">No ar agora</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf8ff] text-sky">
                <PlusCircle className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {workspace.missions.map((mission) => (
                <div key={mission.id} className="rounded-[24px] bg-[#f8fcff] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-ink">{mission.title}</div>
                      <div className="mt-1 text-sm text-ink/58">
                        {mission.subject} • {mission.classroomName}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] ${
                        mission.status === "PUBLISHED"
                          ? "bg-[#eafbf0] text-[#137d54]"
                          : mission.status === "DRAFT"
                            ? "bg-[#fff5df] text-[#b77a00]"
                            : "bg-[#eef2f6] text-ink/55"
                      }`}
                    >
                      {mission.status.toLowerCase()}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-ink/60">
                    <span>{mission.challengeCount} desafios</span>
                    <span>{mission.averageProgress}% avg</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={mission.averageProgress} tone="sky" />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        {workspace.missions.map((mission) => (
          <article key={mission.id} className="panel p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef9ff] text-sky">
                    <BookOpenText className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-black text-ink">{mission.title}</h2>
                    <p className="text-sm text-ink/58">
                      {mission.subject} • {mission.classroomName} • {mission.xpReward} XP base
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-ink/66">{mission.description}</p>
              </div>

              <div className="grid min-w-[220px] gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-[20px] bg-[#f4fbff] px-4 py-3">
                  <div className="text-xs font-bold uppercase tracking-[0.22em] text-ink/40">Progresso</div>
                  <div className="mt-2 text-2xl font-black text-ink">{mission.averageProgress}%</div>
                </div>
                <div className="rounded-[20px] bg-[#fff8e7] px-4 py-3">
                  <div className="text-xs font-bold uppercase tracking-[0.22em] text-ink/40">Alcance</div>
                  <div className="mt-2 text-2xl font-black text-ink">{mission.studentCount}</div>
                </div>
                <div className="rounded-[20px] bg-[#eefcf4] px-4 py-3">
                  <div className="text-xs font-bold uppercase tracking-[0.22em] text-ink/40">Finalizados</div>
                  <div className="mt-2 text-2xl font-black text-ink">{mission.completionCount}</div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <ProgressBar value={mission.averageProgress} tone="mint" />
            </div>

            <div className="mt-6 grid gap-3 lg:grid-cols-3">
              {mission.challenges.map((challenge) => (
                <div key={challenge.id} className="rounded-[24px] border border-ink/10 bg-white/85 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#edf8ff] font-black text-sky">
                      {challenge.orderIndex}
                    </div>
                    <span className="rounded-full bg-[#fff4df] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#bf7e00]">
                      {challenge.type.toLowerCase()}
                    </span>
                  </div>
                  <div className="mt-4 font-semibold text-ink">{challenge.title}</div>
                  <div className="mt-2 text-sm leading-6 text-ink/60">{challenge.prompt}</div>
                  <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#127a53]">
                    <CheckCircle2 className="h-4 w-4" />
                    +{challenge.xpReward} XP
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
