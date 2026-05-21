import { AIMissionBuilder } from "@/components/ai-mission-builder";
import { getSession } from "@/lib/auth";
import { getTeacherWorkspace } from "@/lib/teacher-data";

export default async function TeacherCreateAIMissionPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const workspace = await getTeacherWorkspace(session.userId);

  return (
    <AIMissionBuilder
      classrooms={workspace.classrooms.map((classroom) => ({
        id: classroom.id,
        name: classroom.name,
        grade: classroom.grade,
      }))}
    />
  );
}
