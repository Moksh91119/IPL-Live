import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "../services/api";
import { disconnectSocket } from "../services/socket";

export type AuthContextValue = {
  username: string;
  role: "user" | "admin" | null;
  isAuthenticated: boolean;
  loading: boolean;
  authenticating: boolean;
  login: (u: string, p: string) => Promise<void>;
  register: (u: string, p: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export { AuthContext };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"user" | "admin" | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem("ipl_token");
    localStorage.removeItem("ipl_username");
    disconnectSocket();
    setUsername("");
    setRole(null);
    setIsAuthenticated(false);
  }, []);

  const saveSession = useCallback(
    (data: {
      token: string;
      user: { username: string; role: "user" | "admin" };
    }) => {
      localStorage.setItem("ipl_token", data.token);
      localStorage.setItem("ipl_username", data.user.username);
      setUsername(data.user.username);
      setRole(data.user.role);
      setIsAuthenticated(true);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = localStorage.getItem("ipl_token");

      if (!token) {
        if (!cancelled) setLoading(false);
        return;
      }

      try {
        const { user } = await api.getMe();

        if (!cancelled) {
          localStorage.setItem("ipl_username", user.username);
          setUsername(user.username);
          setRole(user.role);
          setIsAuthenticated(true);
        }
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const authenticate = useCallback(
    async (mode: "login" | "register", u: string, p: string) => {
      setAuthenticating(true);

      try {
        const response = await api[mode](u, p);
        saveSession(response);
      } finally {
        setAuthenticating(false);
      }
    },
    [saveSession],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      username,
      role,
      isAuthenticated,
      loading,
      authenticating,
      login: (u: string, p: string) => authenticate("login", u, p),
      register: (u: string, p: string) => authenticate("register", u, p),
      logout,
    }),
    [
      username,
      role,
      isAuthenticated,
      loading,
      authenticating,
      authenticate,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
