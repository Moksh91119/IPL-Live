import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "../services/api";

type AuthContextValue = {
  username: string;
  isAuthenticated: boolean;
  loading: boolean;
  login: (u: string, p: string) => Promise<void>;
  register: (u: string, p: string) => Promise<void>;
  logout: () => void;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState(
    localStorage.getItem("ipl_username") ?? "",
  );
  const [loading, setLoading] = useState(false);
  const saveSession = (data: { token: string; user: { username: string } }) => {
    localStorage.setItem("ipl_token", data.token);
    localStorage.setItem("ipl_username", data.user.username);
    setUsername(data.user.username);
  };
  const authenticate = async (
    mode: "login" | "register",
    u: string,
    p: string,
  ) => {
    setLoading(true);
    try {
      saveSession(await api[mode](u, p));
    } finally {
      setLoading(false);
    }
  };
  const value = useMemo(
    () => ({
      username,
      isAuthenticated: Boolean(localStorage.getItem("ipl_token")),
      loading,
      login: (u: string, p: string) => authenticate("login", u, p),
      register: (u: string, p: string) => authenticate("register", u, p),
      logout: () => {
        localStorage.removeItem("ipl_token");
        localStorage.removeItem("ipl_username");
        setUsername("");
      },
    }),
    [username, loading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
