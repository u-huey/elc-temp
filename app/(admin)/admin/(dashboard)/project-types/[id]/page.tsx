
import {
  ProjectTypeEditRex,
  projectTypeEditTitle,
} from "@/modules/project-type/presentation/components/ProjectTypeEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await projectTypeEditTitle((await params).id) };
}

export default async function EditProjectTypePage({ params }: { params: Promise<{ id: string }> }) {
  return <ProjectTypeEditRex id={(await params).id} />;
}
