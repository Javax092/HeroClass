"use client";

import Link from "next/link";
import { Lock, Play, Sparkles, Star } from "lucide-react";
import { motion } from "framer-motion";
import { ProgressBar } from "@/components/progress-bar";

type MissionMapProps = {
  missions: Array<{
    id: string;
    title: string;
    subject: string;
    description: string;
    progressPercent: number;
    unlocked: boolean;
    completed: boolean;
    completedChallenges: number;
    challengeCount: number;
    currentChallengeId?: string | null;
  }>;
  activeMissionId?: string | null;
};

export function MissionMap({ missions, activeMissionId }: MissionMapProps) {
  return (
    <div className="space-y-5">
      {missions.map((mission, index) => {
        const isActive = mission.id === activeMissionId;
        const connectorVisible = index < missions.length - 1;
        const isBossStage = (index + 1) % 4 === 0 || index === missions.length - 1;

        return (
          <div key={mission.id} className="relative pl-8">
            <div className="absolute left-0 top-10 flex w-8 justify-center">
              <div
                className={`glow-dot flex items-center justify-center rounded-full border-4 ${
                  mission.completed
                    ? "h-7 w-7 border-mint bg-mint/20 text-[#167750]"
                    : isActive
                      ? `border-sun bg-sun/15 text-[#ac7400] ${isBossStage ? "h-8 w-8" : "h-7 w-7"}`
                      : `border-white/30 bg-[#132239] text-white/40 ${isBossStage ? "h-8 w-8" : "h-7 w-7"}`
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </div>
            </div>
            {connectorVisible ? (
              <div className="absolute left-[15px] top-16 h-[calc(100%+0.75rem)] w-[2px] rounded-full bg-[linear-gradient(180deg,rgba(255,204,92,.85),rgba(94,200,255,.48),rgba(255,255,255,.12))]" />
            ) : null}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -4 }}
              className={`relative rounded-[32px] p-[1px] ${
                isActive
                  ? "bg-gradient-to-r from-sun via-sky to-mint"
                  : isBossStage
                    ? "bg-gradient-to-r from-[#ffb347]/60 via-[#ff7c6e]/40 to-[#8a77ff]/30"
                    : "bg-white/0"
              }`}
            >
              <div
                className={`rounded-[31px] p-5 ${
                  mission.unlocked
                    ? "bg-[linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03)),linear-gradient(180deg,#0d1b32,#0b1628)] text-white"
                    : "bg-[linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.02)),linear-gradient(180deg,#0a1422,#09111d)] text-white/45"
                }`}
              >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="tiny-label">
                    {isBossStage ? "boss stage" : "fase"} {index + 1}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-white">{mission.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/62">{mission.description}</p>
                  <div className="mt-3 inline-flex rounded-full border border-sky/20 bg-sky/10 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-sky">
                    {mission.subject}
                  </div>
                </div>
                <div className={`flex items-center justify-center rounded-[22px] ${isBossStage ? "h-14 w-14" : "h-12 w-12"} bg-white/8 text-white`}>
                  {mission.unlocked ? <Star className="h-5 w-5 text-sun" /> : <Lock className="h-5 w-5" />}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-sm text-white/58">
                <span>{mission.completedChallenges}/{mission.challengeCount} desafios</span>
                <span>{mission.progressPercent}%</span>
              </div>
              <div className="mt-2">
                <ProgressBar value={mission.progressPercent} tone={mission.completed ? "mint" : "sky"} />
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <div className="xp-badge">+{Math.max(60, mission.challengeCount * 30)} XP</div>
                <Link
                  href={mission.unlocked ? `/student/missions/${mission.id}` : "#"}
                  className={`inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold transition ${
                    mission.unlocked
                      ? "bg-[linear-gradient(135deg,#1b7dff,#6957ff)] text-white shadow-[0_16px_34px_rgba(61,110,255,.34)] hover:-translate-y-0.5"
                      : "cursor-not-allowed bg-white/8 text-white/40"
                  }`}
                >
                  {mission.unlocked ? (
                    <>
                      {isActive ? "Continuar missão" : "Abrir missão"}
                      <Play className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    "Bloqueada"
                  )}
                </Link>
              </div>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
