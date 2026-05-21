import { redirect } from "next/navigation";
import { ArrowUpRight, Compass, Flag, Lock, Sparkles, Wand2, Zap } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<{
    role?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession();
  const params = await searchParams;
  const requestedRole = params?.role === "student" ? "student" : "teacher";

  if (session?.role === "TEACHER") {
    redirect("/teacher");
  }

  if (session?.role === "STUDENT") {
    redirect("/student");
  }

  const isStudent = requestedRole === "student";
  const headline = isStudent ? "Entrar para jogar, aprender e avançar." : "Entrar para comandar progresso com clareza.";
  const supportingText = isStudent
    ? "Seu mapa de missões, checkpoints, ranking e energia da turma abre daqui. Tudo com ritmo de app premium e leitura instantânea."
    : "Campanhas, ritmo da turma, progresso e decisões pedagógicas vivem em uma central leve, viva e pronta para ação.";
  const featureCards = isStudent
    ? [
        {
          icon: Wand2,
          title: "Missões desbloqueadas",
          body: "Acompanhe a jornada ativa, veja objetivos claros e sinta avanço a cada checkpoint.",
          accent: "from-[#2cc9ff]/25 via-transparent to-transparent",
          iconColor: "text-sky",
        },
        {
          icon: Flag,
          title: "Progresso que aparece",
          body: "XP, ranking e progresso da turma entram em cena com contraste e recompensa visual.",
          accent: "from-[#ffd36f]/25 via-transparent to-transparent",
          iconColor: "text-sun",
        },
      ]
    : [
        {
          icon: Compass,
          title: "Leitura da turma",
          body: "Veja direção, ritmo e pontos de intervenção sem afogar a tela em ruído.",
          accent: "from-[#63c9ff]/25 via-transparent to-transparent",
          iconColor: "text-sky",
        },
        {
          icon: Lock,
          title: "Controle com confiança",
          body: "Acesso seguro, papéis protegidos e fluxo pronto para rotina real de sala.",
          accent: "from-[#59f0ba]/22 via-transparent to-transparent",
          iconColor: "text-mint",
        },
      ];

  const stats = isStudent
    ? [
        ["XP da semana", "+160"],
        ["Ranking", "#2"],
        ["Checkpoint", "4/5"],
      ]
    : [
        ["Turmas ativas", "12"],
        ["Quests no ar", "08"],
        ["XP Pulse", "+320"],
      ];

  return (
    <main className="login-scene min-h-screen overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="login-orb ambient-shift left-[-8%] top-[5%] h-72 w-72 bg-[#56d3ff]" />
      <div className="login-orb floaty-delay right-[-10%] top-[8%] h-80 w-80 bg-[#8b6dff]" />
      <div className="login-orb bottom-[-8%] left-[24%] h-72 w-72 bg-[#59f0ba]/70" />

      <div className="login-shell mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl items-center gap-8 px-5 py-6 sm:px-7 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:py-10">
        <section className="relative space-y-6 py-2 lg:pr-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="pill border-white/10 bg-white/8 text-white/86">
              {isStudent ? <Wand2 className="h-4 w-4 text-sun" /> : <Sparkles className="h-4 w-4 text-sun" />}
              {isStudent ? "Entrada do aluno liberada" : "Central viva para turmas em movimento"}
            </span>
            <span className="stat-chip border-white/10 bg-white/8 text-white/76">
              <Zap className="h-3.5 w-3.5 text-sky" />
              premium flow
            </span>
          </div>

          <div className="max-w-2xl space-y-4">
            <h1 className="font-display text-5xl font-black leading-[0.9] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
              {headline}
            </h1>
            <p className="max-w-xl text-base leading-8 text-white/72 sm:text-lg">
              {supportingText}
            </p>
          </div>

          <div className="grid max-w-2xl gap-4 md:grid-cols-2">
            {featureCards.map(({ icon: Icon, title, body, accent, iconColor }) => (
              <div key={title} className="login-card card-lift p-5 sm:p-6">
                <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-br ${accent}`} />
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/8 shadow-[0_12px_24px_rgba(3,10,24,.18)]">
                    <Icon className={`h-6 w-6 ${iconColor}`} />
                  </div>
                  <div className="mt-5 font-display text-[1.75rem] font-black tracking-[-0.04em] text-white">{title}</div>
                  <div className="mt-2 max-w-sm text-sm leading-7 text-white/68">{body}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="login-card max-w-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="tiny-label text-white/42">{isStudent ? "student preview" : "teacher preview"}</div>
                <div className="mt-2 font-display text-3xl font-black tracking-[-0.04em] text-white">
                  {isStudent ? "Sua jornada já começa com feedback claro." : "Sua leitura da turma começa em 10 segundos."}
                </div>
              </div>
              <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-semibold text-white/72">
                pronto para demo
                <ArrowUpRight className="ml-2 inline h-4 w-4 text-sky" />
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {stats.map(([label, value]) => (
                <div key={label} className="login-stat-card p-4">
                  <div className="tiny-label text-white/42">{label}</div>
                  <div className="mt-2 text-2xl font-black text-white">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="relative">
          <div className="pointer-events-none absolute inset-6 rounded-[40px] bg-sky/12 blur-3xl" />
          <LoginForm initialRole={requestedRole} />
        </div>
      </div>
    </main>
  );
}
