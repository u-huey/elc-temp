"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { googleLoginAction } from "../actions";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

function isGoogleReady(): boolean {
  // `google` chỉ tồn tại như 1 biến global sau khi script GIS
  // (accounts.google.com/gsi/client, load trong app/layout.tsx) chạy xong —
  // dùng typeof để tránh ReferenceError khi tham chiếu 1 identifier chưa
  // từng được khai báo.
  return typeof google !== "undefined" && !!google.accounts?.oauth2;
}

export function useGoogleLogin() {
  const router = useRouter();
  const clientRef = useRef<google.accounts.oauth2.CodeClient | null>(null);
  const [ready, setReady] = useState(false);
  // Riêng với lỗi cấu hình (thiếu client_id, initCodeClient ném lỗi vì
  // config sai) — khác lỗi "chưa sẵn sàng" (script GIS chưa load xong, còn
  // đang polling): cái này không bao giờ tự hết, phải hiện ra cho biết thay
  // vì để nút disable mãi mãi không rõ lý do.
  const [configError, setConfigError] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: (code: string) => googleLoginAction(code),
    onSuccess: (result) => {
      if (result.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
      }
    },
  });

  useEffect(() => {
    let cancelled = false;

    function tryInit() {
      if (cancelled || clientRef.current) return;

      if (!GOOGLE_CLIENT_ID) {
        setConfigError("Chưa cấu hình NEXT_PUBLIC_GOOGLE_CLIENT_ID");
        return;
      }

      if (!isGoogleReady()) {
        setTimeout(tryInit, 100);
        return;
      }

      // `prompt` thiếu trong type CodeClientConfig của package
      // @types/google.accounts (thư viện thực tế vẫn hỗ trợ) — gán qua biến
      // đã type để né excess-property-check.
      const config: google.accounts.oauth2.CodeClientConfig & {
        prompt?: "" | "none" | "consent" | "select_account";
      } = {
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        ux_mode: "popup",
        prompt: "consent",
        callback: (response) => loginMutation.mutate(response.code),
      };
      try {
        clientRef.current = google.accounts.oauth2.initCodeClient(config);
        setReady(true);
      } catch (err) {
        // initCodeClient validate config đồng bộ — client_id sai định dạng/
        // domain chưa được authorize trong Google Cloud Console ném lỗi ở
        // đây, trước khi user kịp bấm gì cả.
        console.error("[useGoogleLogin] initCodeClient failed:", err);
        setConfigError("Không thể khởi tạo đăng nhập Google — kiểm tra lại Client ID/domain đã authorize");
      }
    }

    tryInit();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function signIn() {
    clientRef.current?.requestCode();
  }

  return { signIn, ready, configError, isPending: loginMutation.isPending, result: loginMutation.data };
}
