import type { DashboardData } from "../../types";
export function StatsPanels({ data }: { data: DashboardData }) {
  const max = Math.max(...data.titleCounts.map((t) => t.count), 1);
  return (
    <div className="stats-grid">
      <section className="panel">
        <h3>IPL titles</h3>
        <div className="bar-chart">
          {data.titleCounts.map((t) => (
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
          {data.seasonRecords.map((t) => (
            <div className="record-row" key={t.code}>
              <b>{t.code}</b>
              <div className="record-track">
                <span
                  style={{ width: `${(t.wins / (t.wins + t.losses)) * 100}%` }}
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
