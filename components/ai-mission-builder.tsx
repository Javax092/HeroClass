"use client";

import { ChallengeType, MissionStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Sparkles, WandSparkles } from "lucide-react";

const fieldClassName =
  "w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20";
const fieldLabelClassName = "text-sm font-semibold text-slate-300";
const sectionLabelClassName = "text-xs font-semibold uppercase tracking-[0.28em] text-slate-400";

type ClassroomOption = {
  id: string;
  name: string;
  grade: string;
};

type DraftChallenge = {
  title: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  xpReward: number;
  rewardCoins: number;
  type: ChallengeType;
};

type DraftMission = {
  title: string;
  description: string;
  narrative: string;
  suggestedXPReward: number;
  challenges: DraftChallenge[];
};

type AIMissionBuilderProps = {
  classrooms: ClassroomOption[];
};

export function AIMissionBuilder({ classrooms }: AIMissionBuilderProps) {
  const router = useRouter();
  const [subject, setSubject] = useState("Matemática");
  const [grade, setGrade] = useState("5º ano");
  const [theme, setTheme] = useState("Frações");
  const [challengeCount, setChallengeCount] = useState(4);
  const [difficulty, setDifficulty] = useState<"leve" | "medio" | "desafiador">("medio");
  const [source, setSource] = useState<"openai" | "fallback" | null>(null);
  const [draft, setDraft] = useState<DraftMission | null>(null);
  const [classroomId, setClassroomId] = useState(classrooms[0]?.id ?? "");
  const [status, setStatus] = useState<MissionStatus>(MissionStatus.DRAFT);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/ai/generate-mission", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject,
        grade,
        theme,
        challengeCount,
        difficulty,
      }),
    });

    const payload = (await response.json()) as {
      error?: string;
      source?: "openai" | "fallback";
      mission?: DraftMission;
    };

    setLoading(false);

    if (!response.ok || !payload.mission || !payload.source) {
      setError(payload.error ?? "Não foi possível gerar a missão.");
      return;
    }

    setSource(payload.source);
    setDraft(payload.mission);
  }

  function updateChallenge(index: number, updater: (challenge: DraftChallenge) => DraftChallenge) {
    setDraft((current) => {
      if (!current) return current;

      return {
        ...current,
        challenges: current.challenges.map((challenge, challengeIndex) =>
          challengeIndex === index ? updater(challenge) : challenge,
        ),
      };
    });
  }

  async function handleSave() {
    if (!draft) {
      return;
    }

    setSaving(true);
    setError("");

    const response = await fetch("/api/teacher/missions/save-ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: draft.title,
        subject,
        description: draft.description,
        narrative: draft.narrative,
        classroomId,
        xpReward: draft.suggestedXPReward,
        status,
        challenges: draft.challenges,
      }),
    });

    const payload = (await response.json()) as { error?: string };
    setSaving(false);

    if (!response.ok) {
      setError(payload.error ?? "Não foi possível salvar a missão.");
      return;
    }

    router.push("/teacher/missions?created=1");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden border-white/10 bg-slate-950/70 p-6 shadow-2xl md:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,.16),transparent_28%),radial-gradient(circle_at_82%_10%,rgba(168,85,247,.14),transparent_24%),linear-gradient(180deg,rgba(15,23,42,.08),transparent)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent" />
        <div className="flex items-start justify-between gap-4">
          <div className="relative">
            <p className={sectionLabelClassName}>AI mission forge</p>
            <h1 className="mt-2 font-display text-4xl font-black tracking-[-0.04em] text-slate-50">
              Gerar missão com IA
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              Escreva o foco pedagógico. A IA monta título, narrativa, fases e desafios prontos para revisão.
            </p>
          </div>
          <div className="relative flex h-14 w-14 items-center justify-center rounded-3xl border border-cyan-400/20 bg-slate-900/90 text-cyan-300 shadow-[0_0_40px_rgba(34,211,238,.14)]">
            <Bot className="h-7 w-7" />
          </div>
        </div>

        <form onSubmit={handleGenerate} className="relative mt-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className={fieldLabelClassName}>Matéria</span>
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className={fieldClassName}
                placeholder="Matemática"
              />
            </label>
            <label className="space-y-2">
              <span className={fieldLabelClassName}>Série</span>
              <input
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                className={fieldClassName}
                placeholder="5º ano"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.2fr_.8fr_.8fr]">
            <label className="space-y-2">
              <span className={fieldLabelClassName}>Tema opcional</span>
              <input
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
                className={fieldClassName}
                placeholder="Frações para 5º ano"
              />
            </label>
            <label className="space-y-2">
              <span className={fieldLabelClassName}>Quantidade de desafios</span>
              <input
                type="number"
                min={3}
                max={8}
                value={challengeCount}
                onChange={(event) => setChallengeCount(Number(event.target.value))}
                className={fieldClassName}
              />
            </label>
            <label className="space-y-2">
              <span className={fieldLabelClassName}>Dificuldade</span>
              <select
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}
                className={fieldClassName}
              >
                <option value="leve">Leve</option>
                <option value="medio">Média</option>
                <option value="desafiador">Desafiadora</option>
              </select>
            </label>
          </div>

          <button type="submit" className="button-primary" disabled={loading}>
            {loading ? "Gerando missão..." : "Gerar com IA"}
            <WandSparkles className="ml-2 h-4 w-4" />
          </button>
        </form>
      </section>

      {error ? (
        <div className="rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-4 py-4 text-sm font-medium text-rose-200">
          {error}
        </div>
      ) : null}

      {draft ? (
        <section className="space-y-5">
          <div className="panel border-white/10 bg-slate-950/70 p-6 shadow-2xl md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className={sectionLabelClassName}>Revisão do professor</p>
                <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-slate-50">
                  Editar antes de publicar
                </h2>
              </div>
              <div
                className={`rounded-full border px-4 py-2 text-sm font-bold ${
                  source === "openai"
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                    : "border-amber-400/20 bg-amber-400/10 text-amber-200"
                }`}
              >
                {source === "openai" ? "gerado com OpenAI" : "fallback local ativo"}
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className={fieldLabelClassName}>Título</span>
                <input
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  className={fieldClassName}
                />
              </label>
              <label className="space-y-2">
                <span className={fieldLabelClassName}>Turma</span>
                <select
                  value={classroomId}
                  onChange={(event) => setClassroomId(event.target.value)}
                  className={fieldClassName}
                >
                  {classrooms.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name} • {classroom.grade}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-4 block space-y-2">
              <span className={fieldLabelClassName}>Descrição</span>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                className={fieldClassName}
              />
            </label>

            <label className="mt-4 block space-y-2">
              <span className={fieldLabelClassName}>Narrativa curta</span>
              <textarea
                rows={4}
                value={draft.narrative}
                onChange={(event) => setDraft({ ...draft, narrative: event.target.value })}
                className={fieldClassName}
              />
            </label>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className={fieldLabelClassName}>XP sugerido</span>
                <input
                  type="number"
                  min={20}
                  max={500}
                  value={draft.suggestedXPReward}
                  onChange={(event) => setDraft({ ...draft, suggestedXPReward: Number(event.target.value) })}
                  className={fieldClassName}
                />
              </label>
              <label className="space-y-2">
                <span className={fieldLabelClassName}>Status</span>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as MissionStatus)}
                  className={fieldClassName}
                >
                  <option value={MissionStatus.DRAFT}>Rascunho</option>
                  <option value={MissionStatus.PUBLISHED}>Publicada</option>
                  <option value={MissionStatus.ARCHIVED}>Arquivada</option>
                </select>
              </label>
              <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">
                <div className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">fases</div>
                <div className="mt-2 text-3xl font-black text-slate-50">{draft.challenges.length}</div>
                <div className="mt-1 text-sm text-slate-300">Estrutura pronta para revisão final</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {draft.challenges.map((challenge, index) => (
              <article
                key={`${challenge.title}-${index}`}
                className="panel border-white/10 bg-slate-950/70 p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/20 bg-slate-900/90 font-black text-cyan-200">
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">fase</div>
                      <div className="font-display text-2xl font-black text-slate-50">{challenge.title}</div>
                    </div>
                  </div>
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-violet-200">
                    {challenge.type.toLowerCase()}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>Título da fase</span>
                    <input
                      value={challenge.title}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({ ...current, title: event.target.value }))
                      }
                      className={fieldClassName}
                    />
                  </label>
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>Tipo</span>
                    <select
                      value={challenge.type}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({
                          ...current,
                          type: event.target.value as ChallengeType,
                        }))
                      }
                      className={fieldClassName}
                    >
                      <option value={ChallengeType.QUIZ}>Quiz</option>
                      <option value={ChallengeType.PUZZLE}>Puzzle</option>
                      <option value={ChallengeType.OPEN_RESPONSE}>Resposta aberta</option>
                    </select>
                  </label>
                </div>

                <label className="mt-4 block space-y-2">
                  <span className={fieldLabelClassName}>Pergunta</span>
                  <textarea
                    rows={3}
                    value={challenge.prompt}
                    onChange={(event) =>
                      updateChallenge(index, (current) => ({ ...current, prompt: event.target.value }))
                    }
                    className={fieldClassName}
                  />
                </label>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {challenge.options.map((option, optionIndex) => (
                    <label key={`${index}-${optionIndex}`} className="space-y-2">
                      <span className={fieldLabelClassName}>Alternativa {optionIndex + 1}</span>
                      <input
                        value={option}
                        onChange={(event) =>
                          updateChallenge(index, (current) => ({
                            ...current,
                            options: current.options.map((item, currentOptionIndex) =>
                              currentOptionIndex === optionIndex ? event.target.value : item,
                            ),
                          }))
                        }
                        className={fieldClassName}
                      />
                    </label>
                  ))}
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>Resposta correta</span>
                    <select
                      value={challenge.correctAnswer}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({ ...current, correctAnswer: event.target.value }))
                      }
                      className={fieldClassName}
                    >
                      {challenge.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>Explicação simples</span>
                    <textarea
                      rows={3}
                      value={challenge.explanation}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({ ...current, explanation: event.target.value }))
                      }
                      className={fieldClassName}
                    />
                  </label>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>XP</span>
                    <input
                      type="number"
                      min={10}
                      max={120}
                      value={challenge.xpReward}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({ ...current, xpReward: Number(event.target.value) }))
                      }
                      className={fieldClassName}
                    />
                  </label>
                  <label className="space-y-2">
                    <span className={fieldLabelClassName}>Moedas</span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={challenge.rewardCoins}
                      onChange={(event) =>
                        updateChallenge(index, (current) => ({
                          ...current,
                          rewardCoins: Number(event.target.value),
                        }))
                      }
                      className={fieldClassName}
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" className="button-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Salvando missão..." : "Salvar missão revisada"}
              <CheckCircle2 className="ml-2 h-4 w-4" />
            </button>
            <Link href="/teacher/missions" className="button-secondary">
              Voltar às missões
            </Link>
            <div className="pill border-white/10 bg-slate-950/60 text-slate-200">
              <Sparkles className="h-4 w-4 text-sun" />
              professor revisa antes de publicar
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
