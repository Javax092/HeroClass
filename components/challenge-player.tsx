"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Badge, CheckCircle2, Coins, Sparkles, XCircle, Zap } from "lucide-react";

type ChallengePlayerProps = {
  challenge: {
    id: string;
    title: string;
    prompt: string;
    explanation?: string | null;
    xpReward: number;
    rewardCoins: number;
    options: string[];
    previousAttempt: {
      selectedAnswer: string;
      isCorrect: boolean;
      xpEarned: number;
      coinsEarned: number;
      reviewCompletedAt?: string | Date | null;
    } | null;
    nextChallengeId: string | null;
    adaptiveChildren?: Array<{
      id: string;
      title: string;
      kind: string;
    }>;
    supportMode?: string;
    topicInsight?: {
      masteryBand: string;
      currentDifficulty: number;
      wrongStreak: number;
      accuracyRate: number;
      averageResponseMs: number;
    } | null;
  };
};

type SubmitResult = {
  ok: boolean;
  alreadyAnswered?: boolean;
  isCorrect: boolean;
  xpEarned: number;
  coinsEarned: number;
  energy?: number;
  explanation?: string | null;
  alternativeExplanation?: string | null;
  encouragement: string;
  nextChallengeId: string | null;
  badgesUnlocked: Array<{
    code: string;
    name: string;
    description: string;
  }>;
  breakdown: Array<{
    label: string;
    xp: number;
    coins: number;
  }>;
  level?: {
    level: number;
    title: string;
  };
  canReview?: boolean;
  adaptation?: {
    masteryBand: string;
    difficultyTier: number;
    accuracyRate: number;
    averageResponseMs: number;
    wrongStreak: number;
    adaptiveChallenge: {
      id: string;
      title: string;
      kind: string;
    } | null;
  } | null;
};

export function ChallengePlayer({ challenge }: ChallengePlayerProps) {
  const startedAtRef = useRef(Date.now());
  const [selected, setSelected] = useState(challenge.previousAttempt?.selectedAnswer ?? "");
  const [result, setResult] = useState<SubmitResult | null>(
    challenge.previousAttempt
      ? {
          ok: true,
          isCorrect: challenge.previousAttempt.isCorrect,
          xpEarned: challenge.previousAttempt.xpEarned,
          coinsEarned: challenge.previousAttempt.coinsEarned,
          explanation: challenge.explanation,
          encouragement: challenge.previousAttempt.isCorrect
            ? "Checkpoint já concluído com sucesso."
            : "Checkpoint registrado. A explicação abaixo ajuda a fechar a lógica.",
          nextChallengeId: challenge.nextChallengeId,
          badgesUnlocked: [],
          breakdown: [],
          canReview:
            !challenge.previousAttempt.isCorrect && !challenge.previousAttempt.reviewCompletedAt,
          adaptation: null,
        }
      : null,
  );
  const [loading, setLoading] = useState(false);
  const [reviewState, setReviewState] = useState<{
    recovered: number;
    message: string;
  } | null>(null);

  async function handleSubmit(answer: string) {
    if (loading || result) {
      return;
    }

    setSelected(answer);
    setLoading(true);

    const response = await fetch(`/api/student/challenges/${challenge.id}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        answer,
        responseTimeMs: Date.now() - startedAtRef.current,
      }),
    });

    const payload = (await response.json()) as SubmitResult & { error?: string };

    if (!response.ok) {
      setLoading(false);
      setReviewState({
        recovered: 0,
        message: payload.error ?? "Não foi possível registrar a resposta.",
      });
      return;
    }

    setResult(payload);
    setLoading(false);
  }

  async function handleReview() {
    if (loading || !result?.canReview) {
      return;
    }

    setLoading(true);

    const response = await fetch(`/api/student/challenges/${challenge.id}/review`, {
      method: "POST",
    });

    const payload = (await response.json()) as { recovered?: number; message?: string; error?: string };
    setLoading(false);

    setReviewState({
      recovered: payload.recovered ?? 0,
      message: response.ok
        ? payload.message ?? "Revisão concluída."
        : payload.error ?? "Não foi possível concluir a revisão.",
    });

    if (response.ok) {
      setResult((current) => (current ? { ...current, canReview: false } : current));
    }
  }

  const tone = result?.isCorrect ? "from-mint to-sky" : "from-coral to-[#ffb36a]";

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        {challenge.options.map((option) => {
          const selectedThis = selected === option;
          const disabled = !!result || loading;

          return (
            <button
              key={option}
              type="button"
              disabled={disabled}
              onClick={() => handleSubmit(option)}
              className={`rounded-[28px] border px-5 py-4 text-left transition ${
                selectedThis
                  ? "border-transparent bg-[linear-gradient(135deg,#1b7dff,#6657ff)] text-white shadow-[0_18px_36px_rgba(61,110,255,.34)]"
                  : "border-white/8 bg-white/5 text-white hover:-translate-y-0.5 hover:bg-white/8"
              } ${disabled && !selectedThis ? "opacity-85" : ""}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold leading-6">{option}</span>
                {selectedThis && result?.isCorrect ? <CheckCircle2 className="h-5 w-5 text-mint" /> : null}
                {selectedThis && result && !result.isCorrect ? <XCircle className="h-5 w-5 text-[#ffd6d6]" /> : null}
              </div>
            </button>
          );
        })}
      </div>

      {result ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`overflow-hidden rounded-[30px] bg-gradient-to-r ${tone} p-[1px]`}
        >
          <div className="rounded-[30px] bg-[linear-gradient(180deg,#0d1b32,#091321)] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="tiny-label">
                  {result.isCorrect ? "acerto" : "continue subindo"}
                </div>
                <h3 className="mt-2 font-display text-3xl font-black text-white">
                  {result.isCorrect ? "Resposta certeira" : "Quase lá"}
                </h3>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-sun/16 bg-sun/10 px-4 py-2 text-sm font-bold text-white">
                <Sparkles className="h-4 w-4 text-sun" />
                +{result.xpEarned} XP
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-white/68">{result.encouragement}</p>
            {result.explanation ? (
              <div className="mt-4 rounded-[24px] border border-white/8 bg-white/5 p-4 text-sm leading-7 text-white/66">
                {result.explanation}
              </div>
            ) : null}
            {result.alternativeExplanation ? (
              <div className="mt-3 rounded-[24px] border border-mint/16 bg-mint/10 p-4 text-sm leading-7 text-white/78">
                {result.alternativeExplanation}
              </div>
            ) : null}

            {result.breakdown.length ? (
              <div className="mt-4 grid gap-3">
                {result.breakdown.map((item) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between rounded-[22px] border border-white/8 bg-white/5 px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-white/72">{item.label}</span>
                    <span className="flex items-center gap-3 font-bold text-white">
                      {item.xp ? (
                        <span className="inline-flex items-center gap-1 text-sky">
                          <Zap className="h-4 w-4" />+{item.xp}
                        </span>
                      ) : null}
                      {item.coins ? (
                        <span className="inline-flex items-center gap-1 text-[#b67d00]">
                          <Coins className="h-4 w-4" />+{item.coins}
                        </span>
                      ) : null}
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : null}

            {result.badgesUnlocked.length ? (
              <div className="mt-4 rounded-[26px] border border-sun/16 bg-sun/10 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-sun">
                  <Badge className="h-4 w-4" />
                  badge liberado
                </div>
                <div className="mt-3 space-y-3">
                  {result.badgesUnlocked.map((badge) => (
                    <motion.div
                      key={badge.code}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-[22px] border border-white/8 bg-[#0e1728] px-4 py-3"
                    >
                      <div className="font-semibold text-white">{badge.name}</div>
                      <div className="mt-1 text-sm text-white/60">{badge.description}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : null}

            {reviewState ? (
              <div className="mt-4 rounded-[22px] border border-mint/16 bg-mint/10 px-4 py-3 text-sm font-medium text-white">
                {reviewState.message}
              </div>
            ) : null}

            {result.adaptation ? (
              <div className="mt-4 rounded-[24px] border border-white/8 bg-white/5 p-4 text-sm text-white/70">
                <div className="font-semibold text-white">
                  {result.adaptation.masteryBand === "RISK"
                    ? "Modo reforço ativado"
                    : result.adaptation.masteryBand === "ADVANCED"
                      ? "Modo domínio ativado"
                      : "Ritmo ajustado"}
                </div>
                <div className="mt-2 leading-7">
                  Taxa de acerto: {result.adaptation.accuracyRate}% • tempo médio:{" "}
                  {result.adaptation.averageResponseMs
                    ? `${Math.round(result.adaptation.averageResponseMs / 1000)}s`
                    : "sem histórico"}{" "}
                  • sequência de erros: {result.adaptation.wrongStreak}
                </div>
                {result.adaptation.adaptiveChallenge ? (
                  <Link
                    href={`/student/challenges/${result.adaptation.adaptiveChallenge.id}`}
                    className="button-secondary mt-4 px-4 py-2 text-sm"
                  >
                    {result.adaptation.adaptiveChallenge.kind === "REINFORCEMENT"
                      ? "Abrir reforço"
                      : "Abrir bônus"}
                  </Link>
                ) : null}
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="rounded-full border border-sky/16 bg-sky/10 px-4 py-2 text-sm font-bold text-sky">
                +{result.xpEarned} XP
              </div>
              <div className="rounded-full border border-sun/16 bg-sun/10 px-4 py-2 text-sm font-bold text-sun">
                <Coins className="mr-2 inline h-4 w-4" />
                +{result.coinsEarned} moedas
              </div>
              {result.canReview ? (
                <button type="button" onClick={handleReview} className="button-secondary" disabled={loading}>
                  Concluir revisão
                </button>
              ) : null}
              {result.nextChallengeId ? (
                <Link href={`/student/challenges/${result.nextChallengeId}`} className="button-primary">
                  Próximo desafio
                </Link>
              ) : (
                <Link href="/student/ranking" className="button-primary">
                  Ver ranking
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
