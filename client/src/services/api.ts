import { API_BASE_URL } from "../utils/constants";
import type {
  ApiMatch,
  ApiNotification,
  ApiSubscription,
  ApiTeam,
  ApiUser,
} from "../types/api";

interface AuthResponse {
  success: boolean;
  token: string;
  user: ApiUser;
}

export type SubscriptionField =
  | "*"
  | "captain"
  | "headCoach"
  | "homeGround"
  | "titles"
  | "wins"
  | "losses"
  | "points";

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

  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  register: (username: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  getMe: () => request<{ success: boolean; user: ApiUser }>("/auth/me"),

  getTeams: () =>
    request<{ success: boolean; count: number; teams: ApiTeam[] }>("/teams"),

  getSubscriptions: () =>
    request<{
      success: boolean;
      count: number;
      subscriptions: ApiSubscription[];
    }>("/subscriptions"),

  followTeam: (teamId: string) =>
    request("/subscriptions/" + teamId, {
      method: "PUT",
      body: JSON.stringify({ fields: ["*"] }),
    }),

  unfollowTeam: (teamId: string) =>
    request("/subscriptions/" + teamId, {
      method: "DELETE",
    }),

  subscribeToTeam: (teamId: string, fields: SubscriptionField[] = ["*"]) =>
    request("/subscriptions/" + teamId, {
      method: "PUT",
      body: JSON.stringify({ fields }),
    }),

  unsubscribeFromTeam: (teamId: string) =>
    request("/subscriptions/" + teamId, {
      method: "DELETE",
    }),

  getNotifications: (page = 1, limit = 50) =>
    request<{
      success: boolean;
      notifications: ApiNotification[];
      unreadCount: number;
      total: number;
      page: number;
      limit: number;
    }>(`/notifications?page=${page}&limit=${limit}`),

  markAllRead: () =>
    request("/notifications/read-all", {
      method: "PATCH",
    }),

  getLiveMatch: () =>
    request<{ success: boolean; match: ApiMatch | null }>("/matches/live"),

  updateTeam: (
    teamId: string,
    updates: Partial<
      Pick<
        ApiTeam,
        | "captain"
        | "headCoach"
        | "homeGround"
        | "titles"
        | "wins"
        | "losses"
        | "points"
      >
    >,
  ) =>
    request<{ success: boolean; message: string; team: ApiTeam }>(
      `/teams/${teamId}`,
      {
        method: "PATCH",
        body: JSON.stringify(updates),
      },
    ),
};
