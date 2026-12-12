import { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [, refresh] = useState(0);

  if (loading) {
    return <main role="status">Restoring session…</main>;
  }

  return isAuthenticated ? (
    <DashboardPage key="dashboard" />
  ) : (
    <AuthPage onAuthenticated={() => refresh((v) => v + 1)} />
  );
}
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
