
import {
  BranchEditRex,
  branchEditTitle,
} from "@/modules/branch/presentation/components/BranchEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await branchEditTitle((await params).id) };
}

export default async function EditBranchPage({ params }: { params: Promise<{ id: string }> }) {
  return <BranchEditRex id={(await params).id} />;
}
