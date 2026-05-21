import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduQuest",
  description: "Plataforma SaaS de missões educacionais gamificadas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
