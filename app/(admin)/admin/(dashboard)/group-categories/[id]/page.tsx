
import { GroupEditRex,groupEditTitle } from "@/modules/group/presentation/components/GroupEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await groupEditTitle((await params).id) };
}

export default async function EditGroupPage({ params }: { params: Promise<{ id: string }> }) {
  return <GroupEditRex id={(await params).id} />;
}
