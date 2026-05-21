import Link from "next/link";
import { Bot, Sparkles, Swords, Zap } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
      <Link href="/" className="flex items-center gap-3">
        <div className="pulse-soft relative flex h-14 w-14 items-center justify-center rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04)),linear-gradient(145deg,#102342,#0a1730)] text-white shadow-glow">
          <Swords className="h-6 w-6" />
        </div>
        <div>
          <div className="font-display text-2xl font-black tracking-tight text-white">
            HeroClass
          </div>
          <div className="tiny-label">Learn. Level up. Repeat.</div>
        </div>
      </Link>

      <nav className="flex items-center gap-3">
        <span className="pill hidden md:inline-flex">
          <Zap className="h-4 w-4 text-sun" />
          Progressão viva
        </span>
        <span className="pill hidden md:inline-flex">
          <Bot className="h-4 w-4 text-sky" />
          IA copiloto
        </span>
        <Link href="/login?role=teacher" className="button-primary">
          <Sparkles className="mr-2 h-4 w-4 text-sun" />
          Entrar como professor
        </Link>
      </nav>
    </header>
  );
}
