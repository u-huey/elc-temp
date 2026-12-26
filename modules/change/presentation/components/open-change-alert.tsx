import { ClockIcon } from "lucide-react";
import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/shared/components/rex/ui/alert";

import { ACTION_LABEL } from "../../application/changeList";
import type { OpenChange } from "../../domain/types";

export function OpenChangeAlert({ change, noun, href, detail }: { change: OpenChange; noun: string; href?: string; detail?: string }) {
  if (change.unknown) {
    return (
      <Alert className="shrink-0">
        <ClockIcon aria-hidden />
        <AlertTitle>Chưa kiểm được yêu cầu đang mở</AlertTitle>
        <AlertDescription>
          Chưa cho sửa hay xoá để khỏi ghi đè yêu cầu đang chờ. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert className="shrink-0">
      <ClockIcon aria-hidden />
      <AlertTitle>{change.status === "rejected" ? "Yêu cầu bị trả về" : `${noun} này đang chờ duyệt`}</AlertTitle>
      <AlertDescription>
        {change.reason && <span className="block break-words">Lý do: {change.reason}</span>}
        {change.requestedByName} đã gửi yêu cầu {ACTION_LABEL[change.action].toLowerCase()}.{" "}
        {detail ?? `Yêu cầu còn mở nên chưa sửa hay xoá được ${noun.toLowerCase()} này. Người soạn sửa tiếp ở “Yêu cầu của tôi”.`}
        {href && (
          <Link href={href} className="block">
            Xem yêu cầu
          </Link>
        )}
      </AlertDescription>
    </Alert>
  );
}
