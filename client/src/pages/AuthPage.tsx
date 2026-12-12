import { AuthBrandPanel } from "../components/auth/AuthBrandPanel";
import { AuthForm } from "../components/auth/AuthForm";
export function AuthPage({ onAuthenticated }: { onAuthenticated: () => void }) {
  return (
    <main className="auth-page">
      <AuthBrandPanel />
      <AuthForm onAuthenticated={onAuthenticated} />
    </main>
  );
}
