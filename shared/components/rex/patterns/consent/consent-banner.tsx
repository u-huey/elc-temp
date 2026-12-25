"use client";

import Link from "next/link";
import { Button } from "@/shared/components/rex/ui/button";
import { Card, CardContent, CardDescription, CardFooter } from "@/shared/components/rex/ui/card";
import type { ConsentState } from "@/shared/lib/consent";
import { useProductFloating } from "@/shared/providers/product-floating-provider";
import { ConsentPreferences } from "./consent-preferences";
import { useConsent } from "./use-consent";

export function ConsentBanner({ initialConsent }: { initialConsent: ConsentState | null }) {
  const { asking, choice, editing, setEditing, save } = useConsent(initialConsent);
  const { active: aboveDock } = useProductFloating();

  return (
    <>
      {asking && (
        <div
          role="region"
          aria-labelledby="consent-title"
          className={`fixed inset-x-0 z-50 w-full transition duration-300 ease-out starting:translate-y-full starting:opacity-0 sm:inset-x-auto sm:left-4 sm:max-w-sm ${
            aboveDock ? "bottom-16 sm:bottom-20 lg:bottom-2" : "bottom-0 sm:bottom-4 lg:bottom-2"
          }`}
        >
          <Card className="gap-2 rounded-b-none border-b-0 py-3 shadow-xl sm:rounded-b-xl sm:border-b">
            <CardContent className="flex flex-col gap-2 px-3">
              <h2 id="consent-title" className="sr-only">Website dùng cookie</h2>
              <CardDescription>
                Cookie giúp đo lượt truy cập và hiện quảng cáo phù hợp.{" "}
                <Link href="/chinh-sach-thu-thap-va-xu-ly-du-lieu-ca-nhan" className="underline underline-offset-2 hover:text-foreground">
                  Chính sách dữ liệu
                </Link>
              </CardDescription>
            </CardContent>
            <CardFooter className={`flex gap-2 pl-3 ${aboveDock ? "pr-3" : "pr-18 sm:pr-3"}`}>
              <Button variant="ghost" onClick={() => setEditing(true)}>
                Tùy chọn
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => save({ analytics: "denied", ads: "denied" })}>
                Từ chối
              </Button>
              <Button className="flex-1" onClick={() => save(choice)}>
                Đồng ý
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
      <ConsentPreferences open={editing} onOpenChange={setEditing} choice={choice} onSave={save} />
    </>
  );
}
