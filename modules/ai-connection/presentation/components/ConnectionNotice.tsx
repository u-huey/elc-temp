import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/rex/ui/empty";

export function ConnectionNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <section aria-label={title} className="max-w-2xl rounded-xl bg-card p-6">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{detail}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  );
}
