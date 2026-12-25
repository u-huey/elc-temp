"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect,useState } from "react";

import { MagicLinkStatusRex } from "@/shared/components/rex/form/magic-link-status";

import { verifyMagicLinkTokenAction } from "../actions";

// Token nằm ở URL fragment (#token) — KHÔNG BAO GIỜ ở query string, vì
// fragment không bao giờ được browser gửi lên server (không bị log lại).
function readTokenFromHash(): string | null {
  return window.location.hash.replace(/^#/, "") || null;
}

export function MagicLinkClient() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [parsed, setParsed] = useState(false);

  useEffect(() => {
    setToken(readTokenFromHash());
    setParsed(true);
  }, []);

  // verifyMagicLinkTokenAction KHÔNG redirect() server-side — nó chỉ trả
  // {user, error}. Điều hướng theo role làm ở effect bên dưới, phía client.
  const { data, isError, error } = useQuery({
    queryKey: ["verify-magic-link", token],
    queryFn: () => verifyMagicLinkTokenAction(token as string),
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (data?.user) {
      router.push(data.user.role === "member" ? "/" : "/admin");
      router.refresh();
    }
  }, [data, router]);

  if (parsed && !token) return <MagicLinkStatusRex state="invalid" />;
  if (isError || data?.error) {
    return <MagicLinkStatusRex state="error" message={data?.error ?? (error as Error)?.message} />;
  }
  return <MagicLinkStatusRex state="loading" />;
}
