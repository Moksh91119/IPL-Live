import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "../components/dashboard/Header";
import { Scoreboard } from "../components/dashboard/Scoreboard";
import { StatsPanels } from "../components/dashboard/StatsPanels";
import { NotificationsPanel } from "../components/notifications/NotificationsPanel";
import { TeamCard } from "../components/teams/TeamCard";
import { TeamPreferences } from "../components/teams/TeamPreferences";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { getSocket } from "../services/socket";
import { demoDashboard } from "../services/mockData";
import type { DashboardData, Notification, Team } from "../types";

export function DashboardPage() {
  const { username, logout } = useAuth();
  const [data, setData] = useState<DashboardData>({
    ...demoDashboard,
    user: { username: username || "Rahul" },
  });
  const [apiNotice, setApiNotice] = useState("");
  const followedIds = useMemo(
    () => new Set(data.followedTeams.map((t) => t.id)),
    [data.followedTeams],
  );
  const loadDashboard = useCallback(async () => {
    try {
      const result = await api.dashboard();
      setData((current) => ({
        ...current,
        ...result,
        user: result.user ?? current.user,
        followedTeams: result.followedTeams ?? current.followedTeams,
        discoverTeams: result.discoverTeams ?? current.discoverTeams,
        notifications: result.notifications ?? current.notifications,
        score: result.score ?? current.score,
        titleCounts: result.titleCounts ?? current.titleCounts,
        seasonRecords: result.seasonRecords ?? current.seasonRecords,
      }));
      setApiNotice("");
    } catch {
      setApiNotice(
        "Showing sample dashboard data — connect the dashboard API to load live account data.",
      );
    }
  }, []);
  useEffect(() => {
    void loadDashboard();
    const socket = getSocket();
    socket.connect();
    socket.on("score:update", (score) =>
      setData((current) => ({
        ...current,
        score: { ...current.score, ...score },
      })),
    );
    socket.on("notification:new", (notification: Notification) =>
      setData((current) => ({
        ...current,
        notifications: [notification, ...current.notifications],
      })),
    );
    socket.on("team:update", (updatedTeam: Team) =>
      setData((current) => ({
        ...current,
        followedTeams: current.followedTeams.map((t) =>
          t.id === updatedTeam.id ? updatedTeam : t,
        ),
        discoverTeams: current.discoverTeams.map((t) =>
          t.id === updatedTeam.id ? updatedTeam : t,
        ),
      })),
    );
    return () => {
      socket.off("score:update");
      socket.off("notification:new");
      socket.off("team:update");
      socket.disconnect();
    };
  }, [loadDashboard]);
  const toggleFollow = async (team: Team) => {
    const wasFollowing = followedIds.has(team.id);
    setData((current) => ({
      ...current,
      followedTeams: wasFollowing
        ? current.followedTeams.filter((t) => t.id !== team.id)
        : [...current.followedTeams, team],
      discoverTeams: wasFollowing
        ? [...current.discoverTeams, team]
        : current.discoverTeams.filter((t) => t.id !== team.id),
    }));
    try {
      await (wasFollowing
        ? api.unfollowTeam(team.id)
        : api.followTeam(team.id));
    } catch {
      setApiNotice(
        "Team selection changed locally; the server did not confirm the update.",
      );
    }
  };
  const markAllRead = async () => {
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((n) => ({
        ...n,
        unread: false,
      })),
    }));
    try {
      await api.markAllRead();
    } catch {
      setApiNotice(
        "Notifications marked read locally; the server did not confirm the update.",
      );
    }
  };
  return (
    <div className="dashboard-shell">
      <Header username={username || data.user.username} onLogout={logout} />
      <div className="dashboard-layout">
        <main className="dashboard-main">
          <div className="welcome-row">
            <div>
              <h1>Good evening, {username || data.user.username}</h1>
              <p>Following {data.followedTeams.length} teams · all caught up</p>
            </div>
          </div>
          {apiNotice && <div className="api-notice">{apiNotice}</div>}
          <Scoreboard score={data.score} />
          <section className="my-teams-section">
            <div className="section-heading">
              <h2>My teams</h2>
              <span>{data.followedTeams.length} of 10 subscribed</span>
            </div>
            <div className="my-teams-grid">
              {data.followedTeams.map((team) => (
                <TeamCard
                  key={team.id}
                  team={team}
                  followed
                  onToggle={() => void toggleFollow(team)}
                />
              ))}
            </div>
          </section>
          <StatsPanels data={data} />
          <section className="discover-section">
            <div className="section-heading">
              <h2>Discover teams</h2>
            </div>
            <div className="discover-grid">
              {data.discoverTeams.map((team) => (
                <TeamCard
                  key={team.id}
                  team={team}
                  followed={false}
                  onToggle={() => void toggleFollow(team)}
                />
              ))}
            </div>
          </section>
          <section className="preferences-section">
            <div className="section-heading">
              <h2>Team notification preferences</h2>
            </div>
            <div className="preferences-grid">
              {data.followedTeams.map((team) => (
                <TeamPreferences key={team.id} team={team} />
              ))}
            </div>
          </section>
        </main>
        <NotificationsPanel
          notifications={data.notifications}
          onMarkAllRead={() => void markAllRead()}
        />
      </div>
    </div>
  );
}
