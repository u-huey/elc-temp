import { MagicLinkClient } from "@/modules/auth/presentation/components/MagicLinkClient";

export default function MagicLinkPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-16">
      <MagicLinkClient />
    </main>
  );
}
