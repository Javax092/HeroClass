import { Compass, Sparkles } from "lucide-react";
import { MissionMap } from "@/components/mission-map";
import { getSession } from "@/lib/auth";
import { getStudentWorkspace } from "@/lib/student-data";

export default async function StudentMissionsPage() {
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
            <div className="tiny-label text-white/40">mission map</div>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.05em]">Trilha desbloqueada</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/64">Cada node representa uma fase da sua jornada. Siga a conexão luminosa e avance checkpoint por checkpoint.</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-sun">
            <Compass className="h-7 w-7" />
          </div>
        </div>
      </section>

      <section className="panel p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.22em] text-white/46">
          <Sparkles className="h-4 w-4 text-sun" />
          fases da semana
        </div>
        {workspace.missions.length ? (
          <MissionMap missions={workspace.missions} activeMissionId={workspace.activeMission?.id} />
        ) : (
          <div className="rounded-[28px] border border-dashed border-white/12 bg-white/4 px-5 py-10 text-center">
            <h2 className="font-display text-3xl font-black text-white">Trilha ainda fechada</h2>
            <p className="mt-3 text-sm leading-7 text-white/60">Seu professor ainda não liberou uma missão.</p>
          </div>
        )}
      </section>
    </div>
  );
}
