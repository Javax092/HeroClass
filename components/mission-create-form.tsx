import { ChallengeType, MissionStatus } from "@prisma/client";
import { WandSparkles } from "lucide-react";
import { createMissionAction } from "@/app/teacher/missions/actions";
import { MissionSubmitButton } from "@/components/mission-submit-button";

type MissionCreateFormProps = {
  classrooms: Array<{
    id: string;
    name: string;
    grade: string;
  }>;
};

const challengeTypes = [
  { label: "Quiz", value: ChallengeType.QUIZ },
  { label: "Puzzle", value: ChallengeType.PUZZLE },
  { label: "Resposta aberta", value: ChallengeType.OPEN_RESPONSE },
] as const;

export function MissionCreateForm({ classrooms }: MissionCreateFormProps) {
  return (
    <form action={createMissionAction} className="panel space-y-6 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ink/45">
            Nova missão
          </p>
          <h2 className="mt-2 font-display text-3xl font-black text-ink">Montar campanha manual</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink/66">
            Estruture objetivo, turma e desafios em uma única passada.
          </p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-[#eef9ff] text-sky">
          <WandSparkles className="h-7 w-7" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-ink/70">Título</span>
          <input
            name="title"
            required
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
            placeholder="Expedição dos Ângulos"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-ink/70">Disciplina</span>
          <input
            name="subject"
            required
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
            placeholder="Matemática"
          />
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-ink/70">Descrição</span>
        <textarea
          name="description"
          required
          rows={3}
          className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
          placeholder="Jornada com checkpoints rápidos e boss final."
        />
      </label>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-ink/70">Narrativa</span>
        <textarea
          name="narrative"
          rows={3}
          className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
          placeholder="Opcional: contexto curto para ambientar a missão."
        />
      </label>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-ink/70">Turma</span>
          <select
            name="classroomId"
            required
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
          >
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name} • {classroom.grade}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-ink/70">XP base</span>
          <input
            name="xpReward"
            type="number"
            min={20}
            max={500}
            defaultValue={120}
            required
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-ink/70">Status</span>
          <select
            name="status"
            defaultValue={MissionStatus.PUBLISHED}
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
          >
            <option value={MissionStatus.PUBLISHED}>Publicada</option>
            <option value={MissionStatus.DRAFT}>Rascunho</option>
            <option value={MissionStatus.ARCHIVED}>Arquivada</option>
          </select>
        </label>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-ink/45">Desafios</p>
          <span className="rounded-full bg-[#fff6de] px-3 py-1 text-xs font-bold uppercase tracking-[0.24em] text-[#a16a00]">
            até 3 etapas
          </span>
        </div>

        {[1, 2, 3].map((index) => (
          <div key={index} className="rounded-[24px] border border-ink/10 bg-white/80 p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#edf8ff] font-black text-sky">
                {index}
              </div>
              <div className="font-semibold text-ink">Checkpoint {index}</div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-semibold text-ink/70">Título</span>
                <input
                  name={`challengeTitle${index}`}
                  required={index === 1}
                  className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
                  placeholder={index === 1 ? "Radar inicial" : "Desafio opcional"}
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-semibold text-ink/70">Tipo</span>
                <select
                  name={`challengeType${index}`}
                  defaultValue={ChallengeType.QUIZ}
                  className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
                >
                  {challengeTypes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-4 block space-y-2">
              <span className="text-sm font-semibold text-ink/70">Prompt</span>
              <textarea
                name={`challengePrompt${index}`}
                rows={2}
                required={index === 1}
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
                placeholder="Descreva a tarefa com clareza."
              />
            </label>

            <label className="mt-4 block max-w-[220px] space-y-2">
              <span className="text-sm font-semibold text-ink/70">XP do desafio</span>
              <input
                name={`challengeReward${index}`}
                type="number"
                min={5}
                max={300}
                defaultValue={index === 1 ? 40 : 30}
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none transition focus:border-sky"
              />
            </label>
          </div>
        ))}
      </div>

      <MissionSubmitButton />
    </form>
  );
}
