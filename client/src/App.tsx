import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
function AppContent() {
  const { isAuthenticated } = useAuth();
  const [, refresh] = useState(0);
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
