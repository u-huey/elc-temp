"use client";

import { CopyIcon } from "lucide-react";
import { toast } from "sonner";

import { Pane } from "@/shared/components/rex/patterns/pane";
import { Button } from "@/shared/components/rex/ui/button";

const MCP_URL = "https://mcp.dienmayelc.com.vn/mcp";

export function McpAddress() {
  const copy = () =>
    navigator.clipboard
      .writeText(MCP_URL)
      .then(() => toast.success("Đã sao chép địa chỉ"))
      .catch(() => toast.error("Không sao chép được, hãy bôi chọn địa chỉ rồi chép."));

  return (
    <Pane title="Thêm kết nối" description="Trong Claude, thêm custom connector rồi dán địa chỉ này.">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <code className="min-w-0 rounded-lg bg-muted px-3 py-2 font-mono text-sm break-all select-all">{MCP_URL}</code>
        <Button
          variant="secondary"
          className="focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
          onClick={copy}
        >
          <CopyIcon aria-hidden />
          Sao chép địa chỉ
        </Button>
      </div>
    </Pane>
  );
}
