import { DetailFacts } from "@/shared/components/rex/patterns/detail-facts";
import { Pane } from "@/shared/components/rex/patterns/pane";
import { formatDateTime } from "@/shared/lib/format";

import { type ConsentRequest, isLoopbackHost, isMcpId, parseConsentRequest, scopeTexts, WRITE_SCOPE } from "../../domain/consent";
import { callMcp, type McpFailure } from "../../infrastructure/mcpApi";
import { FAILURE_TEXT } from "../failureText";
import { ConnectionNotice } from "./ConnectionNotice";
import { ConsentButtons } from "./consent-buttons";

async function loadRequest(id: string): Promise<ConsentRequest | McpFailure> {
  if (!isMcpId(id)) return "gone";
  const { body, failure } = await callMcp("GET", `/requests/${id}`);
  return failure ?? parseConsentRequest(body) ?? "unavailable";
}

export async function ConsentRex({ requestId }: { requestId: string }) {
  const request = await loadRequest(requestId);
  const asksWrite = typeof request !== "string" && request.scopes.includes(WRITE_SCOPE);
  return (
    <>
      <div className="flex flex-col gap-1 px-3 pt-2 pb-3">
        <h1 className="text-3xl font-normal tracking-tight">Cho phép kết nối AI</h1>
        <p className="text-sm text-muted-foreground">
          Ứng dụng dưới đây muốn đọc dữ liệu web ELC{asksWrite && " và gửi đề xuất thay đổi chờ duyệt"} bằng tài khoản của bạn.
        </p>
      </div>
      {typeof request === "string" ? (
        <ConnectionNotice {...FAILURE_TEXT[request]} />
      ) : (
        <ConsentPane requestId={requestId} request={request} />
      )}
    </>
  );
}

function ConsentPane({ requestId, request }: { requestId: string; request: ConsentRequest }) {
  return (
    <Pane
      className="max-w-2xl"
      title={<span className="font-mono text-2xl break-all">{request.redirectHost}</span>}
      description={
        isLoopbackHost(request.redirectHost)
          ? "Ứng dụng đang chạy trên chính máy này. Chỉ cho phép nếu bạn vừa mở nó và bấm kết nối."
          : "Kiểm tra đúng tên miền này. Chỉ cho phép nếu bạn vừa bấm kết nối ở đó."
      }
    >
      <DetailFacts
        rows={[
          {
            label: "Tên ứng dụng",
            value: (
              <>
                <bdi>{request.clientName || "Không có tên"}</bdi>{" "}
                <span className="text-muted-foreground">(ứng dụng tự khai, ELC không kiểm)</span>
              </>
            ),
          },
          {
            label: "Quyền xin",
            value: (
              <ul className="flex flex-col gap-2">
                {scopeTexts(request.scopes).map((scope) => (
                  <li key={scope.label}>
                    <span className="font-medium">{scope.label}</span>
                    <span className="block text-muted-foreground">{scope.detail}</span>
                  </li>
                ))}
              </ul>
            ),
          },
          { label: "Dữ liệu đi đâu", value: "Nội dung ứng dụng đọc được sẽ gửi tới nhà cung cấp AI của nó." },
          { label: "Hết hạn lúc", value: <span className="font-mono tabular-nums">{formatDateTime(request.expiresAt)}</span> },
        ]}
      />
      <ConsentButtons requestId={requestId} redirectHost={request.redirectHost} asksWrite={request.scopes.includes(WRITE_SCOPE)} />
    </Pane>
  );
}
