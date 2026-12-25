import { AuthShellRex } from "@/shared/components/rex/form/auth-shell";
import { LoginFormRex } from "@/modules/auth/presentation/components/LoginFormRex";

export default function LoginPage() {
  return (
    <AuthShellRex>
      <LoginFormRex />
    </AuthShellRex>
  );
}
