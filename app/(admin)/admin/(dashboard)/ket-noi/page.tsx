import type { Metadata } from "next";

import { ConnectionNotice } from "@/modules/ai-connection/presentation/components/ConnectionNotice";
import { ConsentRex } from "@/modules/ai-connection/presentation/components/ConsentRex";

export const metadata: Metadata = { title: "Kết nối AI", robots: { index: false, follow: false } };

export default async function AiConnectionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { request } = await searchParams;
  if (typeof request === "string") return <ConsentRex requestId={request} />;

  return (
    <>
      <div className="px-3 pt-2 pb-3">
        <h1 className="text-3xl font-normal tracking-tight">Kết nối AI</h1>
      </div>
      <ConnectionNotice
        title="Chưa có yêu cầu kết nối"
        detail="Trang này mở ra khi bạn bấm kết nối trong ứng dụng AI, ví dụ Claude."
      />
    </>
  );
}
