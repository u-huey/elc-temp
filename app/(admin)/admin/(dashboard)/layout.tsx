import { getCurrentUser } from "@/modules/auth/server";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { countInquiriesAction } from "@/modules/inquiry";
import { AdminShell } from "@/shared/components/rex/patterns/admin-shell";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminIconProvider } from "@/shared/providers/admin-icon-provider";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const user = await getCurrentUser(authRepo);

  if (!user) redirect("/login");
  // "member" is the public role (anyone who signs in via Google/magic link)
  // — admin-panel access is always a deliberate promotion by an existing
  // admin (see modules/admin-users), never automatic. Gated here once for
  // the whole dashboard tree instead of per-page.
  if (user.role === "member") redirect("/");

  const shellUser = {
    name: user.name || user.username || user.email,
    email: user.email,
    avatar: user.avatarUrl,
    role: user.role,
  };
  const cookieStore = await cookies();

  const { data: newInquiries } = await countInquiriesAction({ status: "new" });
  return (
    <AdminIconProvider>
      <div data-ui="rex" className="contents">
        <AdminShell
          user={shellUser}
          newInquiries={newInquiries ?? 0}
          sidebarOpen={cookieStore.get("sidebar_state")?.value !== "false"}
        >
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6 overflow-hidden p-2.5 md:p-4.5">
            <Suspense fallback={null}>{children}</Suspense>
          </div>
        </AdminShell>
      </div>
    </AdminIconProvider>
  );
}
