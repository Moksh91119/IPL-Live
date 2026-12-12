import type { Team } from "../../types";

export function StatsPanels({ teams }: { teams: Team[] }) {
  const titleCounts = teams.map((team) => ({
    code: team.code,
    count: team.titles,
  }));
  const seasonRecords = teams.map((team) => ({
    code: team.code,
    wins: team.wins ?? 0,
    losses: team.losses ?? 0,
    points: team.points,
  }));
  const max = Math.max(...titleCounts.map((team) => team.count), 1);

  if (teams.length === 0) {
    return (
      <div className="stats-grid">
        <section className="panel">
          <h3>IPL titles</h3>
          <p className="empty-state">Follow teams to see title statistics.</p>
        </section>
        <section className="panel">
          <h3>Season record</h3>
          <p className="empty-state">Follow teams to see season records.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="stats-grid">
      <section className="panel">
        <h3>IPL titles</h3>
        <div className="bar-chart">
          {titleCounts.map((t) => (
            <div className="bar-column" key={t.code}>
              <strong>{t.count}</strong>
              <div className="bar-track">
                <span
                  style={{ height: `${Math.max((t.count / max) * 100, 2)}%` }}
                />
              </div>
              <small>{t.code}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h3>Season record</h3>
        <div className="record-list">
          {seasonRecords.map((t) => (
            <div className="record-row" key={t.code}>
              <b>{t.code}</b>
              <div className="record-track">
                <span
                  style={{
                    width: `${
                      t.wins + t.losses > 0
                        ? (t.wins / (t.wins + t.losses)) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <span>
                {t.wins}W {t.losses}L · {t.points} pts
              </span>
            </div>
          ))}
        </div>
        <div className="chart-legend">
          <span>■ Won</span>
          <span>□ Lost</span>
        </div>
      </section>
    </div>
  );
}
