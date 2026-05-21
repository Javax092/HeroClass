"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";

type RewardUnlockButtonProps = {
  rewardId: string;
  coinCost: number;
};

export function RewardUnlockButton({ rewardId, coinCost }: RewardUnlockButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUnlock() {
    setLoading(true);
    setError("");

    const response = await fetch(`/api/student/rewards/${rewardId}/unlock`, {
      method: "POST",
    });

    const payload = (await response.json()) as { error?: string };
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Não foi possível desbloquear.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-2">
      <motion.button
        type="button"
        onClick={handleUnlock}
        disabled={loading}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="button-primary w-full"
      >
        {loading ? "Desbloqueando..." : `Desbloquear por ${coinCost} moedas`}
      </motion.button>
      {error ? <div className="text-xs font-medium text-coral">{error}</div> : null}
    </div>
  );
}
