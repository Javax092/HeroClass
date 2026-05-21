import { StudentShell } from "@/components/student-shell";
import { requireSession } from "@/lib/auth";
import { getStudentWorkspace } from "@/lib/student-data";

export default async function StudentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession("STUDENT");
  const workspace = await getStudentWorkspace(session.userId);

  return <StudentShell session={session} player={workspace.profile}>{children}</StudentShell>;
}
