import { Sparkles } from "lucide-react";

type StudentAvatarProps = {
  codename: string;
  seed?: string | null;
  size?: "sm" | "lg";
};

export function StudentAvatar({ codename, seed, size = "lg" }: StudentAvatarProps) {
  const initials = codename
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const boxSize = size === "lg" ? "h-24 w-24" : "h-14 w-14";

  return (
    <div className={`pulse-soft relative ${boxSize} overflow-hidden rounded-[32px] border border-white/12 bg-[#071827] shadow-glow`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,204,92,.95),transparent_24%),radial-gradient(circle_at_74%_84%,rgba(94,200,255,.82),transparent_34%),radial-gradient(circle_at_60%_18%,rgba(148,97,255,.48),transparent_22%),linear-gradient(135deg,#0a1730,#11264a_58%,#0b2137)]" />
      <div className="absolute inset-x-4 bottom-3 h-5 rounded-full bg-white/10 blur-md" />
      <div className="absolute right-2 top-2 rounded-full bg-white/12 p-1 text-sun">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="relative flex h-full w-full items-center justify-center font-display text-3xl font-black text-white">
        {seed ? seed.slice(0, 1).toUpperCase() : initials}
      </div>
    </div>
  );
}
