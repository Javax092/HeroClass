import { cn } from "@/lib/cn";

type ProgressBarProps = {
  value: number;
  tone?: "sky" | "mint" | "coral" | "sun";
  className?: string;
};

const toneStyles = {
  sky: "from-cyan-400 via-sky-400 to-violet-400",
  mint: "from-emerald-400 via-cyan-400 to-violet-400",
  coral: "from-orange-400 via-amber-400 to-yellow-300",
  sun: "from-yellow-400 via-amber-400 to-orange-400",
};

export function ProgressBar({ value, tone = "sky", className }: ProgressBarProps) {
  return (
    <div
      className={cn(
        "h-3 overflow-hidden rounded-full border border-white/10 bg-slate-800/95 shadow-[inset_0_2px_10px_rgba(2,6,23,.75),0_0_0_1px_rgba(15,23,42,.24)]",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-full rounded-full bg-gradient-to-r transition-all duration-500 before:absolute before:inset-y-[2px] before:right-1 before:w-10 before:rounded-full before:bg-white/20 before:blur-[1px] after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgba(255,255,255,.28),transparent)]",
          toneStyles[tone],
        )}
        style={{ width: `${Math.max(4, Math.min(value, 100))}%` }}
      />
    </div>
  );
}
