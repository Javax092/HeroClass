"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Flag,
  Mail,
  ShieldCheck,
  Sparkles,
  Stars,
  Wand2,
  LockKeyhole,
} from "lucide-react";
import {
  studentDemoCredentials,
  teacherDemoCredentials,
} from "@/lib/demo-content";

type LoginRole = "teacher" | "student";

type LoginFormProps = {
  initialRole: LoginRole;
};

export function LoginForm({ initialRole }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<LoginRole>(initialRole);
  const [email, setEmail] = useState(
    initialRole === "student"
      ? studentDemoCredentials.email
      : teacherDemoCredentials.email,
  );
  const [password, setPassword] = useState(
    initialRole === "student"
      ? studentDemoCredentials.password
      : teacherDemoCredentials.password,
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const nextRole =
      searchParams.get("role") === "student" ? "student" : "teacher";
    setRole(nextRole);
    setEmail(
      nextRole === "student"
        ? studentDemoCredentials.email
        : teacherDemoCredentials.email,
    );
    setPassword(
      nextRole === "student"
        ? studentDemoCredentials.password
        : teacherDemoCredentials.password,
    );
    setError("");
  }, [searchParams]);

  function handleRoleChange(nextRole: LoginRole) {
    setRole(nextRole);
    setEmail(
      nextRole === "student"
        ? studentDemoCredentials.email
        : teacherDemoCredentials.email,
    );
    setPassword(
      nextRole === "student"
        ? studentDemoCredentials.password
        : teacherDemoCredentials.password,
    );
    setError("");
    router.replace(`/login?role=${nextRole}`);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, role }),
    });

    const body = (await response.json()) as {
      error?: string;
      redirectTo?: string;
    };
    setLoading(false);

    if (!response.ok) {
      setError(body.error ?? "Não foi possível autenticar.");
      return;
    }

    router.push(
      body.redirectTo ?? (role === "student" ? "/student" : "/teacher"),
    );
    router.refresh();
  }

  const isStudent = role === "student";
  const portalLabel = isStudent ? "Portal do aluno" : "Portal do professor";

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onSubmit={handleSubmit}
      className="login-form-panel pulse-soft space-y-6 p-6 sm:p-8"
    >
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      <div className="absolute -right-10 top-10 h-28 w-28 rounded-full bg-sky/20 blur-3xl" />
      <div className="absolute -left-10 bottom-12 h-28 w-28 rounded-full bg-[#8b6dff]/20 blur-3xl" />

      <div className="relative flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="pill border-white/10 bg-white/8 text-white/88">
            {isStudent ? (
              <BookOpen className="h-4 w-4 text-sun" />
            ) : (
              <Sparkles className="h-4 w-4 text-sky" />
            )}
            {portalLabel}
          </div>
          <div className="space-y-2">
            <p className="tiny-label text-white/48">
              {isStudent
                ? "Ready to play and learn"
                : "Command progress with clarity"}
            </p>
            <h1 className="max-w-sm font-display text-4xl font-black tracking-[-0.05em] text-white sm:text-[2.7rem]">
              {isStudent
                ? "Entrar na missão da sua turma"
                : "Assumir o controle da próxima fase"}
            </h1>
            <p className="max-w-sm text-sm leading-7 text-white/72 sm:text-[15px]">
              {isStudent
                ? "Abra sua jornada, acompanhe checkpoints e entre no ritmo da turma com XP, ranking e missões ao vivo."
                : "Publique missões, acompanhe energia da sala e leia progresso com a precisão de um produto premium."}
            </p>
          </div>
        </div>
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[24px] border border-white/14 ${
            isStudent
              ? "bg-[linear-gradient(180deg,rgba(255,216,132,.28),rgba(255,170,82,.08))] text-[#ffd98d]"
              : "bg-[linear-gradient(180deg,rgba(115,213,255,.22),rgba(76,126,255,.08))] text-sky"
          }`}
        >
          <div className="absolute inset-0 rounded-[24px] bg-white/8" />
          {isStudent ? (
            <Wand2 className="relative h-7 w-7" />
          ) : (
            <Stars className="relative h-7 w-7" />
          )}
        </motion.div>
      </div>

      <div className="login-segmented">
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="login-segment-active"
          style={{
            transform:
              role === "student" ? "translateX(100%)" : "translateX(0%)",
          }}
        />
        {[
          { value: "teacher" as const, label: "Professor" },
          { value: "student" as const, label: "Aluno" },
        ].map((option) => {
          const active = option.value === role;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleRoleChange(option.value)}
              className={`relative z-10 rounded-[18px] px-4 py-3 text-sm font-bold transition duration-200 ${
                active ? "text-white" : "text-white/58 hover:text-white/84"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-semibold text-white/78">Email</span>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/42" />
          <input
            className="login-input px-12 py-3.5"
            type="email"
            placeholder="voce@HeroClass.app"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-semibold text-white/78">Senha</span>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/42" />
          <input
            className="login-input px-12 py-3.5"
            type="password"
            placeholder="Digite sua senha"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
      </label>

      {error ? (
        <div className="rounded-2xl border border-coral/20 bg-coral/10 px-4 py-3 text-sm font-medium text-[#ffd6d6]">
          {error}
        </div>
      ) : null}

      <motion.button
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="login-cta w-full px-6 py-4 text-base font-bold text-white transition"
        type="submit"
        disabled={loading}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {loading
            ? "Entrando..."
            : isStudent
              ? "Ver minhas missões"
              : "Acessar painel"}
        </span>
      </motion.button>

      <div className="grid gap-3 sm:grid-cols-2">
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4 text-sm text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,.06)]"
        >
          {isStudent ? (
            <Flag className="mb-2 h-4 w-4 text-sun" />
          ) : (
            <Sparkles className="mb-2 h-4 w-4 text-sky" />
          )}
          {isStudent
            ? "Missões publicadas aparecem assim que seu professor liberar uma nova jornada."
            : "Fluxo pronto para professores organizarem progresso sem fricção."}
        </motion.div>
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-[24px] border border-mint/14 bg-[linear-gradient(180deg,rgba(89,240,186,.1),rgba(255,255,255,.04))] px-4 py-4 text-sm text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,.06)]"
        >
          <ShieldCheck className="mb-2 h-4 w-4 text-mint" />
          Sessão protegida por cookie HTTP-only e acesso separado por perfil.
        </motion.div>
      </div>

      <div className="rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.04))] px-4 py-4 text-sm text-white/74 shadow-[inset_0_1px_0_rgba(255,255,255,.07)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="tiny-label text-white/42">acessos demo</div>
            <div className="mt-1 font-semibold text-white">
              Entre em segundos para validar a experiência
            </div>
          </div>
          <div className="hidden rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs font-semibold text-white/68 sm:block">
            seed ativo
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-white/8 bg-[#0d1d35]/72 px-3 py-3">
            <span className="font-semibold text-white">Professor demo:</span>{" "}
            {teacherDemoCredentials.email} / {teacherDemoCredentials.password}
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#0d1d35]/72 px-3 py-3">
            <span className="font-semibold text-white">Aluno demo:</span>{" "}
            {studentDemoCredentials.email} / {studentDemoCredentials.password}
          </div>
        </div>
      </div>
    </motion.form>
  );
}
