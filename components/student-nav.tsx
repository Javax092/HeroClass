"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Backpack, House, Swords, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

const items = [
  { href: "/student", label: "Base", icon: House },
  { href: "/student/missions", label: "Mapa", icon: Swords },
  { href: "/student/ranking", label: "Ranking", icon: Trophy },
  { href: "/student/inventory", label: "Loot", icon: Backpack },
];

export function StudentNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 md:static">
      <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2 rounded-[30px] border border-white/10 bg-[#081423]/88 p-2 shadow-glow backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/student" && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className={cn("relative overflow-hidden rounded-[24px]")}
            >
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-[24px] px-2 py-3 text-center text-white/70 transition",
                  active
                    ? "bg-[linear-gradient(135deg,#1c7dff,#6957ff)] text-white shadow-[0_16px_34px_rgba(61,110,255,.34)]"
                    : "hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-bold uppercase tracking-[0.22em]">{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
