import { useState, type FormEvent } from "react";
import { useAuth } from "../../context/useAuth";

type Props = { onAuthenticated: () => void };
export function AuthForm({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, authenticating } = useAuth();

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const normalizedUsername = username.trim().toLowerCase();
    if (!normalizedUsername) {
      setError("Username is required.");
      return;
    }
    if (
      mode === "register" &&
      (!/^[a-z0-9_]+$/.test(normalizedUsername) ||
        normalizedUsername.length < 3 ||
        normalizedUsername.length > 30)
    ) {
      setError(
        "Username must be 3-30 characters and use only letters, numbers, or underscores.",
      );
      return;
    }
    if (mode === "register" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    try {
      await (mode === "login"
        ? login(normalizedUsername, password)
        : register(normalizedUsername, password));
      onAuthenticated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to authenticate. Please try again.",
      );
    }
  }
  return (
    <section className="auth-form-wrap">
      <div className="auth-form-inner">
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p className="muted">
          {mode === "login"
            ? "Log in to catch up on your teams."
            : "Pick a username to start following teams."}
        </p>
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
            type="button"
          >
            Log in
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
            type="button"
          >
            Register
          </button>
        </div>
        <form onSubmit={submit} noValidate>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
            required
            minLength={3}
            maxLength={30}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "auth-error" : undefined}
          />
          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              required
              minLength={mode === "register" ? 8 : 1}
              maxLength={128}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "auth-error" : undefined}
            />
            <button
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword((v) => !v)}
            >
              ◉
            </button>
          </div>
          {error && (
            <p id="auth-error" className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary-button" disabled={authenticating}>
            {authenticating
              ? "Please wait…"
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>
      </div>
    </section>
  );
}
