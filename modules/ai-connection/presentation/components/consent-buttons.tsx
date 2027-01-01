"use client";

import { useState } from "react";

import { Button } from "@/shared/components/rex/ui/button";
import { Checkbox } from "@/shared/components/rex/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/shared/components/rex/ui/field";

import { type Decision, decideRequestAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function ConsentButtons({
  requestId,
  redirectHost,
  asksWrite,
}: {
  requestId: string;
  redirectHost: string;
  asksWrite: boolean;
}) {
  const [allowWrite, setAllowWrite] = useState(false);
  const [sending, setSending] = useState<Decision | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: Decision) {
    setSending(decision);
    setError(null);
    const result = await decideRequestAction(requestId, decision, allowWrite).catch(() => null);
    if (result?.redirectUrl) {
      window.location.assign(result.redirectUrl);
      return;
    }
    setError(result?.error ?? "Chưa gửi được lựa chọn. Kiểm tra mạng rồi thử lại.");
    setSending(null);
  }

  return (
    <div className="flex flex-col gap-3">
      {asksWrite && (
        <Field orientation="horizontal">
          <Checkbox
            id="allow-write"
            checked={allowWrite}
            onCheckedChange={setAllowWrite}
            disabled={sending !== null}
            aria-describedby="allow-write-note"
            className={FOCUS}
          />
          <FieldContent>
            <FieldLabel htmlFor="allow-write">Cho phép gửi đề xuất thay đổi (chờ người duyệt)</FieldLabel>
            <FieldDescription id="allow-write-note">
              Không tích thì ứng dụng chỉ đọc. Ứng dụng không tự duyệt, không sửa thẳng trên web.
            </FieldDescription>
          </FieldContent>
        </Field>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {sending && (
        <p role="status" className="text-sm break-words text-muted-foreground">Đang chuyển về {redirectHost}</p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="lg" className={FOCUS} disabled={sending !== null} onClick={() => decide("deny")}>
          Từ chối
        </Button>
        <Button size="lg" className={FOCUS} disabled={sending !== null} onClick={() => decide("approve")}>
          Cho phép
        </Button>
      </div>
    </div>
  );
}
