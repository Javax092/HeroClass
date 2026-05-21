import { TeacherShell } from "@/components/teacher-shell";
import { requireSession } from "@/lib/auth";

export default async function TeacherLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession("TEACHER");

  return <TeacherShell session={session}>{children}</TeacherShell>;
}
