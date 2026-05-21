import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Sword,
  Trophy,
  Wand2,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";

const featureCards = [
  {
    icon: Trophy,
    title: "Missões com XP real",
    text: "Cada aula vira campanha com objetivos, streaks, ranking saudável e progresso visível.",
  },
  {
    icon: Brain,
    title: "Aprendizado guiado",
    text: "Desafios curtos, progressão clara e feedback imediato para manter foco e ritmo.",
  },
  {
    icon: Bot,
    title: "IA como copiloto",
    text: "Apoio leve para adaptar tarefas, ajustar dificuldade e acelerar a rotina docente.",
  },
];

const metrics = [
  { label: "tempo para lançar missão", value: "< 2 min" },
  { label: "rituais gamificados", value: "daily + boss" },
  { label: "visão por turma", value: "360°" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-hero-grid bg-hero-grid opacity-60" />
      <div className="glass-orb ambient-shift pointer-events-none left-[-8%] top-20 -z-10 h-64 w-64 bg-sun/20" />
      <div className="glass-orb ambient-shift pointer-events-none right-[-6%] top-14 -z-10 h-80 w-80 bg-sky/20" />
      <div className="glass-orb ambient-shift pointer-events-none left-[36%] top-[22%] -z-10 h-72 w-72 bg-[#8b62ff]/14" />
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-3 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:pb-24 lg:pt-8">
        <div className="space-y-8">
          <span className="pill">
            <Rocket className="h-4 w-4 text-coral" />
            SaaS de missões para ensino fundamental
          </span>

          <div className="space-y-5">
            <h1 className="max-w-4xl font-display text-5xl font-black leading-[0.88] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
              A plataforma que faz
              <br />
              aprender parecer
              <br />
              progresso real.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-white/68">
              HeroClass transforma conteúdo em uma jornada viva. A escola ganha
              operação premium. O aluno sente energia, recompensa e avanço a
              cada checkpoint.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/login?role=teacher" className="button-primary">
              Entrar como professor
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/student/login"
              className="inline-flex items-center justify-center rounded-full border border-sun/20 bg-sun/12 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(255,204,92,.2)] transition hover:-translate-y-0.5 hover:bg-sun/18"
            >
              Começar aventura
              <Wand2 className="ml-2 h-4 w-4 text-sun" />
            </Link>
            <a href="#product" className="button-secondary">
              Explorar plataforma
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="panel card-lift p-5">
                <div className="text-3xl font-black text-white">
                  {metric.value}
                </div>
                <div className="mt-2 text-sm font-medium text-white/60">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-dark relative overflow-hidden p-6">
          <div className="absolute left-6 top-6 h-24 w-24 rounded-full bg-sun/20 blur-3xl" />
          <div className="absolute bottom-8 right-8 h-28 w-28 rounded-full bg-sky/20 blur-3xl" />
          <div className="relative space-y-5">
            <div className="grid gap-4 sm:grid-cols-[1.12fr_.88fr]">
              <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 backdrop-blur">
                <div className="tiny-label text-white/46">quest live</div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="font-display text-3xl font-black">
                    Expedição Numérica
                  </div>
                  <div className="floaty flex h-14 w-14 items-center justify-center rounded-[22px] bg-white/10">
                    <Star className="h-7 w-7 text-sun" />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="stat-chip bg-white/10 text-white/78">
                    <Sparkles className="h-3.5 w-3.5 text-sun" />
                    daily quest
                  </span>
                  <span className="stat-chip bg-white/10 text-white/78">
                    <Sword className="h-3.5 w-3.5 text-sky" />
                    boss ready
                  </span>
                </div>
                <div className="mt-5 rounded-[24px] border border-white/8 bg-[#09111f]/60 p-4">
                  <div className="flex items-center justify-between text-sm text-white/62">
                    <span>Missão em andamento</span>
                    <span>72%</span>
                  </div>
                  <div className="mt-3 h-3 rounded-full bg-white/8">
                    <div className="h-full w-[72%] rounded-full bg-[linear-gradient(90deg,#ffcc5c,#5ec8ff,#59f0ba)]" />
                  </div>
                </div>
              </div>

              <div className="panel-warm p-5 text-white">
                <div className="tiny-label text-white/40">xp pulse</div>
                <div className="mt-3 text-4xl font-black">+240 XP</div>
                <div className="mt-2 text-sm text-white/62">
                  missão mais recente concluída em combo
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-sun">
                  <Zap className="h-4 w-4" />
                  energia em alta
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/10 p-5 backdrop-blur">
              <div className="mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-mint" />
                <span className="font-semibold text-white">
                  Rotina pronta para escalar
                </span>
              </div>
              <div className="space-y-3">
                {[
                  "Trilhas por disciplina",
                  "Relatórios por progresso",
                  "Papéis protegidos por rota",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-[22px] bg-white/10 px-4 py-3"
                  >
                    <span className="font-medium text-white/82">{item}</span>
                    <span className="tiny-label text-sky">ready</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-[24px] border border-white/10 bg-[#0d1d33] p-4 text-white">
                <div className="tiny-label text-white/42">mapa do dia</div>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {[true, true, true, false, false].map((active, index) => (
                    <div
                      key={index}
                      className={`flex h-12 items-center justify-center rounded-2xl font-black ${
                        active
                          ? "bg-[linear-gradient(135deg,#1d7dff,#6858ff)] text-white"
                          : "bg-white/6 text-white/35"
                      }`}
                    >
                      {index + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="product"
        className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8"
      >
        <div className="grid gap-5 lg:grid-cols-3">
          {featureCards.map(({ icon: Icon, title, text }) => (
            <article key={title} className="panel card-lift p-7">
              <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-sky/10 text-sky">
                <Icon className="h-7 w-7" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-black text-white">
                {title}
              </h2>
              <p className="mt-3 text-base leading-7 text-white/68">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
