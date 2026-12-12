import type { Score } from "../../types";
export function Scoreboard({ score }: { score: Score }) {
  return (
    <section className="score-card">
      <div className="score-meta">
        <div>
          <span className="live-tag">● {score.status}</span>
          <span className="match-name">{score.match}</span>
        </div>
        <span className="feed-status">● Feed live</span>
      </div>
      <div className="score-main">
        <div>
          <span className="score-team">{score.battingTeam}</span>
          <strong>
            {score.runs}/{score.wickets}
          </strong>
        </div>
        <div className="score-stats">
          <span>
            OVERS<strong>{score.overs} / 20</strong>
          </span>
          <span>
            RUN RATE<strong>{score.runRate}</strong>
          </span>
        </div>
      </div>
      <div className="score-progress">
        <span
          style={{
            width: `${Math.min((Number(score.overs) / 20) * 100, 100)}%`,
          }}
        />
      </div>
      <div className="score-detail-grid">
        <div>
          <div className="table-heading">
            <span>BATTER</span>
            <span>R</span>
            <span>B</span>
            <span>SR</span>
          </div>
          {score.batters.map((b) => (
            <div className="score-row" key={b.name}>
              <b>{b.name}</b>
              <span>{b.runs}</span>
              <span>{b.balls}</span>
              <span>{b.strikeRate}</span>
            </div>
          ))}
          <div className="table-heading bowler-heading">
            <span>BOWLER</span>
            <span>O</span>
            <span>R-W</span>
            <span>ECON</span>
          </div>
          {score.bowlers.map((b) => (
            <div className="score-row" key={b.name}>
              <b>{b.name}</b>
              <span>{b.overs}</span>
              <span>
                {b.runs}-{b.wickets}
              </span>
              <span>{b.economy}</span>
            </div>
          ))}
        </div>
        <div className="this-over">
          <div className="table-heading">
            <span>THIS OVER · 13</span>
            <span>13 runs</span>
          </div>
          <div className="ball-list">
            {score.recentBalls.map((ball, i) => (
              <span
                className={`ball ball-${ball.toLowerCase()}`}
                key={`${ball}-${i}`}
              >
                {ball}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
