import { Suspense } from "react";

import { AuthShellRex } from "@/shared/components/rex/form/auth-shell";
import { VerifyCodeFormRex } from "@/modules/auth/presentation/components/VerifyCodeFormRex";

export default function VerifyPage() {
  return (
    <AuthShellRex>
      <Suspense>
        <VerifyCodeFormRex />
      </Suspense>
    </AuthShellRex>
  );
}
