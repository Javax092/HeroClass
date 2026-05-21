"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, House, Layers3, Radar } from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/teacher", label: "Central", icon: House },
  { href: "/teacher/classrooms", label: "Turmas", icon: Layers3 },
  { href: "/teacher/missions", label: "Missões", icon: BookMarked },
  { href: "/teacher/reports", label: "Relatórios", icon: Radar },
];

export function TeacherNav() {
  const pathname = usePathname();

  return (
    <nav className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ href, label, icon: Icon }, index) => {
        const active = pathname === href;

        return (
          <motion.div
            key={href}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              href={href}
              className={cn(
                "group block rounded-[28px] border px-4 py-4 transition hover:-translate-y-0.5",
                active
                  ? "border-transparent bg-[linear-gradient(135deg,#111f3c,#0c162d)] text-white shadow-glow"
                  : "border-white/8 bg-white/5 text-white hover:bg-white/8",
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-[20px] transition",
                    active ? "bg-white/12 text-sun" : "bg-white/8 text-sky group-hover:bg-white/12",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="tiny-label opacity-55">modo</div>
                  <div className="font-display text-xl font-black">{label}</div>
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
}
