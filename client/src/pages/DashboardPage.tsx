import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "../components/dashboard/Header";
import { Scoreboard } from "../components/dashboard/Scoreboard";
import { StatsPanels } from "../components/dashboard/StatsPanels";
import { NotificationsPanel } from "../components/notifications/NotificationsPanel";
import { TeamCard } from "../components/teams/TeamCard";
import {
  TeamPreferences,
  type PreferenceField,
} from "../components/teams/TeamPreferences";
import { useAuth } from "../context/useAuth";
import { api } from "../services/api";
import { connectSocket } from "../services/socket";
import { demoDashboard } from "../services/mockData";
import type { ApiMatch, ApiNotification, ApiTeam } from "../types/api";
import type { DashboardData, Notification, Team } from "../types";
import { AdminTeamEditor } from "../components/teams/AdminTeamEditor";

function mapApiTeam(team: ApiTeam): Team {
  return {
    id: team._id,
    code: team.short,
    name: team.name,
    titles: team.titles,
    record: `${team.wins}–${team.losses}`,
    points: team.points,
    captain: team.captain,
    headCoach: team.headCoach,
    homeGround: team.homeGround,
    wins: team.wins,
    losses: team.losses,
  };
}

type LiveMatch = Omit<ApiMatch, "_id"> & {
  _id?: string;
  matchId?: string;
};
type LiveScore = DashboardData["score"] & {
  bowlingTeam: string;
};

function calculateRunRate(runs: number, overs: string): string {
  const [completedOvers, balls = 0] = overs.split(".").map(Number);
  const totalBalls = completedOvers * 6 + balls;
  if (totalBalls === 0) return "0.00";
  return ((runs * 6) / totalBalls).toFixed(2);
}

function calculateEconomy(runs: number, overs: string): string {
  const [completedOvers, balls = 0] = overs.split(".").map(Number);
  const totalBalls = completedOvers * 6 + balls;
  if (totalBalls === 0) return "0.00";
  return ((runs * 6) / totalBalls).toFixed(2);
}

function mapLiveMatch(match: LiveMatch): LiveScore {
  const activeBatters = match.batters
    .filter((batter) => !batter.isOut)
    .slice(0, 2);

  return {
    status: match.status,
    match: match.matchName,
    battingTeam: match.battingTeam,
    bowlingTeam: match.bowlingTeam,
    runs: match.runs,
    wickets: match.wickets,
    overs: match.overs,
    totalOvers: match.totalOvers,
    runRate: calculateRunRate(match.runs, match.overs),
    recentBalls: match.currentOverBalls,

    batters: activeBatters.map((batter) => ({
      name: batter.name,
      runs: batter.runs,
      balls: batter.balls,
      isOnStrike: batter.isOnStrike,
      strikeRate:
        batter.balls === 0
          ? "0.00"
          : ((batter.runs / batter.balls) * 100).toFixed(2),
    })),

    bowlers: [
      {
        name: match.bowler.name,
        overs: match.bowler.overs,
        maidens: 0,
        runs: match.bowler.runsConceded,
        wickets: match.bowler.wickets,
        economy: calculateEconomy(
          match.bowler.runsConceded,
          match.bowler.overs,
        ),
      },
    ],
  };
}

function formatNotificationValue(value: unknown): string {
  if (value === null || value === undefined) return "Removed";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatNotificationTime(createdAt: string): string {
  const timestamp = Date.parse(createdAt);
  if (Number.isNaN(timestamp)) return "Recently";

  const elapsedMinutes = Math.floor((Date.now() - timestamp) / 60_000);
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  return `${elapsedDays}d ago`;
}

function mapApiNotification(
  notification: ApiNotification,
  teams: Team[],
): Notification {
  const teamCode =
    teams.find((team) => team.name === notification.teamName)?.code ??
    notification.title.replace(/\s+updated$/i, "").trim();
  const changeCount = notification.changes.length;

  return {
    id: notification._id,
    teamCode,
    title: `${changeCount} ${changeCount === 1 ? "field" : "fields"} updated`,
    description: notification.teamName,
    time: formatNotificationTime(notification.createdAt),
    unread: !notification.isRead,
    details: notification.changes.map((change) => ({
      label: change.field
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/^./, (character) => character.toUpperCase()),
      value:
        change.oldValue === undefined
          ? formatNotificationValue(change.newValue)
          : `${formatNotificationValue(change.oldValue)} → ${formatNotificationValue(change.newValue)}`,
    })),
  };
}

export function DashboardPage() {
  const { username, logout, role } = useAuth();
  const [data, setData] = useState<DashboardData>({
    ...demoDashboard,
    user: { username: username || "Rahul" },
    followedTeams: [],
    discoverTeams: [],
    notifications: [],
    titleCounts: [],
    seasonRecords: [],
  });
  const [apiNotice, setApiNotice] = useState("");
  const [pendingTeamIds, setPendingTeamIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingPreferenceIds, setPendingPreferenceIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [subscriptionFields, setSubscriptionFields] = useState<
    Record<string, PreferenceField[]>
  >({});
  const [liveScore, setLiveScore] = useState<LiveScore | null>(null);
  const allTeams = useMemo(
    () => [...data.followedTeams, ...data.discoverTeams],
    [data.followedTeams, data.discoverTeams],
  );
  const followedIds = useMemo(
    () => new Set(data.followedTeams.map((t) => t.id)),
    [data.followedTeams],
  );
  const loadDashboardData = useCallback(async () => {
    try {
      const [
        teamsResult,
        subscriptionsResult,
        notificationsResult,
        liveMatchResult,
      ] = await Promise.all([
        api.getTeams(),
        api.getSubscriptions(),
        api.getNotifications(),
        api.getLiveMatch(),
      ]);
      const teams = teamsResult.teams.map(mapApiTeam);
      const subscribedIds = new Set(
        subscriptionsResult.subscriptions.map(({ teamId }) =>
          typeof teamId === "string" ? teamId : teamId._id,
        ),
      );
      const restoredFields = Object.fromEntries(
        subscriptionsResult.subscriptions.map(({ teamId, fields }) => {
          const id = typeof teamId === "string" ? teamId : teamId._id;
          return [id, fields as PreferenceField[]];
        }),
      );

      setData((current) => {
        const persistedNotifications = notificationsResult.notifications.map(
          (notification) => mapApiNotification(notification, teams),
        );
        const persistedIds = new Set(
          persistedNotifications.map((notification) => notification.id),
        );

        return {
          ...current,
          followedTeams: teams.filter((team) => subscribedIds.has(team.id)),
          discoverTeams: teams.filter((team) => !subscribedIds.has(team.id)),
          notifications: [
            ...persistedNotifications,
            ...current.notifications.filter(
              (notification) => !persistedIds.has(notification.id),
            ),
          ],
        };
      });
      setSubscriptionFields(restoredFields);
      setLiveScore(
        liveMatchResult.match ? mapLiveMatch(liveMatchResult.match) : null,
      );
      setApiNotice("");
    } catch {
      setApiNotice("Unable to load dashboard data.");
    }
  }, []);
  useEffect(() => {
    void loadDashboardData();
    const token = localStorage.getItem("ipl_token");
    if (!token) return;

    const socket = connectSocket(token);
    socket.on("connect", () => {
      console.log("Notification socket connected:", socket.id);
    });
    socket.on("connect_error", (error) => {
      console.error("Notification socket connection failed:", error.message);
    });
    socket.on("match:score", (match: LiveMatch) =>
      setLiveScore(mapLiveMatch(match)),
    );
    socket.on("notification:new", (notification: ApiNotification) =>
      setData((current) => {
        const mapped = mapApiNotification(notification, [
          ...current.followedTeams,
          ...current.discoverTeams,
        ]);
        if (current.notifications.some((item) => item.id === mapped.id)) {
          return current;
        }
        return {
          ...current,
          notifications: [mapped, ...current.notifications],
        };
      }),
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
      socket.off("match:score");
      socket.off("notification:new");
      socket.off("team:update");
      socket.disconnect();
    };
  }, [loadDashboardData]);
  const toggleFollow = async (team: Team) => {
    const wasFollowing = followedIds.has(team.id);
    const previousFields = subscriptionFields[team.id];
    setPendingTeamIds((current) => new Set(current).add(team.id));
    setSubscriptionFields((current) => {
      if (wasFollowing) {
        const next = { ...current };
        delete next[team.id];
        return next;
      }
      return { ...current, [team.id]: ["*"] };
    });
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
      setSubscriptionFields((current) => {
        if (previousFields) {
          return { ...current, [team.id]: previousFields };
        }
        const next = { ...current };
        delete next[team.id];
        return next;
      });
      setData((current) => ({
        ...current,
        followedTeams: wasFollowing
          ? [...current.followedTeams, team]
          : current.followedTeams.filter((t) => t.id !== team.id),
        discoverTeams: wasFollowing
          ? current.discoverTeams.filter((t) => t.id !== team.id)
          : [...current.discoverTeams, team],
      }));
      setApiNotice("Unable to update the team subscription. Please try again.");
    } finally {
      setPendingTeamIds((current) => {
        const next = new Set(current);
        next.delete(team.id);
        return next;
      });
    }
  };
  const markAllRead = async () => {
    const unreadIds = new Set(
      data.notifications
        .filter((notification) => notification.unread)
        .map((notification) => notification.id),
    );
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((n) => ({
        ...n,
        unread: false,
      })),
    }));
    try {
      await api.markAllRead();
      setApiNotice("");
    } catch {
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((notification) =>
          unreadIds.has(notification.id)
            ? { ...notification, unread: true }
            : notification,
        ),
      }));
      setApiNotice("Unable to mark notifications as read. Please try again.");
    }
  };
  const updatePreferences = async (
    teamId: string,
    fields: PreferenceField[],
  ) => {
    const previousFields = subscriptionFields[teamId] ?? ["*"];
    setPendingPreferenceIds((current) => new Set(current).add(teamId));
    setSubscriptionFields((current) => ({
      ...current,
      [teamId]: fields,
    }));

    try {
      await api.subscribeToTeam(teamId, fields);
      setApiNotice("");
    } catch {
      setSubscriptionFields((current) => ({
        ...current,
        [teamId]: previousFields,
      }));
      setApiNotice(
        "Unable to save notification preferences. Please try again.",
      );
    } finally {
      setPendingPreferenceIds((current) => {
        const next = new Set(current);
        next.delete(teamId);
        return next;
      });
    }
  };
  const handleAdminTeamUpdate = (updatedTeam: Team) => {
    setData((current) => ({
      ...current,
      followedTeams: current.followedTeams.map((team) =>
        team.id === updatedTeam.id ? updatedTeam : team,
      ),
      discoverTeams: current.discoverTeams.map((team) =>
        team.id === updatedTeam.id ? updatedTeam : team,
      ),
    }));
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
          {role === "admin" && (
            <AdminTeamEditor
              teams={allTeams}
              onUpdated={handleAdminTeamUpdate}
            />
          )}
          <Scoreboard score={liveScore ?? data.score} />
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
                  disabled={pendingTeamIds.has(team.id)}
                />
              ))}
            </div>
          </section>
          <StatsPanels allTeams={allTeams} followedTeams={data.followedTeams} />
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
                  disabled={pendingTeamIds.has(team.id)}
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
                <TeamPreferences
                  key={team.id}
                  team={team}
                  selectedFields={subscriptionFields[team.id] ?? ["*"]}
                  onChange={(fields) => updatePreferences(team.id, fields)}
                  disabled={pendingPreferenceIds.has(team.id)}
                />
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
