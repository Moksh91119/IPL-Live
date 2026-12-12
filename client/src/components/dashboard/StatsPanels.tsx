import type { Team } from "../../types";

interface StatsPanelsProps {
  allTeams: Team[];
  followedTeams: Team[];
}

export function StatsPanels({ allTeams, followedTeams }: StatsPanelsProps) {
  const titleCounts = [...allTeams].sort(
    (a, b) => b.titles - a.titles || a.code.localeCompare(b.code),
  );

  const maxTitles = Math.max(...titleCounts.map((team) => team.titles), 1);

  return (
    <div className="stats-grid">
      <section className="panel">
        <h3>IPL titles</h3>

        {titleCounts.length === 0 ? (
          <p className="empty-state">Team statistics unavailable.</p>
        ) : (
          <div className="bar-chart">
            {titleCounts.map((team) => (
              <div className="bar-column" key={team.id}>
                <strong>{team.titles}</strong>

                <div
                  className="bar-track"
                  title={`${team.name}: ${team.titles} titles`}
                >
                  <span
                    style={{
                      height: `${(team.titles / maxTitles) * 100}%`,
                    }}
                  />
                </div>

                <small>{team.code}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <h3>Season record</h3>

        {followedTeams.length === 0 ? (
          <p className="empty-state">Follow a team to see its season record.</p>
        ) : (
          <>
            <div className="record-list">
              {followedTeams.map((team) => {
                const wins = team.wins ?? 0;
                const losses = team.losses ?? 0;
                const total = wins + losses;
                const winPercentage = total > 0 ? (wins / total) * 100 : 0;

                return (
                  <div className="record-row" key={team.id}>
                    <b>{team.code}</b>

                    <div className="record-track">
                      <span style={{ width: `${winPercentage}%` }} />
                    </div>

                    <span>
                      {wins}W {losses}L · {team.points} pts
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="chart-legend">
              <span>■ Won</span>
              <span>□ Lost</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
