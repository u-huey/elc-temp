import { Pane } from "@/shared/components/rex/patterns/pane";
import { Badge } from "@/shared/components/rex/ui/badge";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/shared/components/rex/ui/item";
import { roleLabel } from "@/shared/lib/admin-nav";
import { formatDateTime } from "@/shared/lib/format";

import { type AiConnection, parseConnections } from "../../domain/connection";
import { scopeTexts } from "../../domain/consent";
import { callMcp, type McpFailure } from "../../infrastructure/mcpApi";
import { FAILURE_TEXT } from "../failureText";
import { ConnectionNotice } from "./ConnectionNotice";
import { DisconnectButton } from "./disconnect-button";
import { McpAddress } from "./mcp-address";

async function loadConnections(): Promise<AiConnection[] | McpFailure> {
  const { body, failure } = await callMcp("GET", "/connections");
  return failure ?? parseConnections(body) ?? "unavailable";
}

export async function ConnectionsRex({ seesEveryone }: { seesEveryone: boolean }) {
  const connections = await loadConnections();
  return (
    <>
      <div className="flex flex-col gap-1 px-3 pt-2 pb-3">
        <h1 className="text-3xl font-normal tracking-tight">Kết nối AI</h1>
        <p className="text-sm text-muted-foreground">Ứng dụng AI đang nối với dữ liệu web ELC và quyền của từng ứng dụng.</p>
      </div>
      <div className="flex max-w-2xl min-w-0 flex-col gap-1.5">
        {typeof connections === "string" ? (
          <ConnectionNotice {...FAILURE_TEXT[connections]} />
        ) : connections.length === 0 ? (
          <ConnectionNotice title="Chưa có kết nối nào" detail="Dán địa chỉ bên dưới vào ứng dụng AI để bắt đầu." />
        ) : (
          <Pane title="Đang kết nối" description={`${connections.length} kết nối`}>
            <ul className="flex flex-col gap-1">
              {connections.map((connection) => (
                <ConnectionItem key={connection.id} connection={connection} showUser={seesEveryone} />
              ))}
            </ul>
          </Pane>
        )}
        <McpAddress />
      </div>
    </>
  );
}

function ConnectionItem({ connection, showUser }: { connection: AiConnection; showUser: boolean }) {
  const owner = showUser && !connection.mine && connection.userName ? ` của ${connection.userName}` : "";
  return (
    <Item size="sm" render={<li />} className="-mx-3 w-auto flex-nowrap items-start">
      <ItemContent className="min-w-0">
        <ItemTitle className="line-clamp-none font-normal">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono break-all">{connection.redirectHost}</span>
            {scopeTexts(connection.scopes).map(({ label }) => (
              <Badge key={label} variant="secondary" className="font-normal">{label}</Badge>
            ))}
          </span>
        </ItemTitle>
        <ItemDescription className="line-clamp-none break-words">
          <bdi>{connection.clientName || "Không có tên"}</bdi> (ứng dụng tự khai)
        </ItemDescription>
        {showUser && (
          <ItemDescription className="line-clamp-none break-words">
            Người dùng: {connection.userName || "Chưa đặt tên"}, {roleLabel(connection.role)}
            {connection.mine && " (bạn)"}
          </ItemDescription>
        )}
        <ItemDescription className="line-clamp-none text-xs">
          Tạo lúc {formatDateTime(connection.createdAt)}.{" "}
          {connection.lastUsedAt ? `Dùng lần cuối ${formatDateTime(connection.lastUsedAt)}.` : "Chưa dùng lần nào."}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <DisconnectButton id={connection.id} name={connection.redirectHost + owner} />
      </ItemActions>
    </Item>
  );
}
