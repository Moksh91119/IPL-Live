import { API_BASE_URL } from "../utils/constants";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("ipl_token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(payload.message || `Request failed (${response.status})`);
  return payload as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; user: { username: string } }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  register: (username: string, password: string) =>
    request<{ token: string; user: { username: string } }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  dashboard: () =>
    request<Partial<import("../types").DashboardData>>("/dashboard"),
  markAllRead: () =>
    request<{ success: boolean }>("/notifications/read-all", {
      method: "PATCH",
    }),
  followTeam: (teamId: string) =>
    request<{ success: boolean }>(`/teams/${teamId}/follow`, {
      method: "POST",
    }),
  unfollowTeam: (teamId: string) =>
    request<{ success: boolean }>(`/teams/${teamId}/unfollow`, {
      method: "POST",
    }),
  updatePreferences: (teamId: string, preferences: string[]) =>
    request<{ success: boolean }>(`/teams/${teamId}/preferences`, {
      method: "PATCH",
      body: JSON.stringify({ preferences }),
    }),
};
