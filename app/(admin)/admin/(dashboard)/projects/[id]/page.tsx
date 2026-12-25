
import { ProjectEditRex,projectEditTitle } from "@/modules/project/presentation/components/ProjectEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await projectEditTitle((await params).id) };
}

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return <ProjectEditRex id={(await params).id} />;
}
