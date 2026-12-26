import { Trash2Icon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/shared/components/rex/ui/button";
import { cn } from "@/shared/lib/utils";

import { DELETED_KINDS, type DeletedKind } from "../../application/deletedKinds";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function DeletedLink({ kind }: { kind: DeletedKind }) {
  return (
    <Link
      href={`${DELETED_KINDS[kind].list}/da-xoa`}
      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-muted-foreground", FOCUS)}
    >
      <Trash2Icon aria-hidden />
      Đã xoá
    </Link>
  );
}
