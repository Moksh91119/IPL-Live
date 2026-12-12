import type { Score } from "../../types";

type ScoreboardScore = Score & {
  bowlingTeam?: string;
};

function getOverRuns(balls: string[]): number {
  return balls.reduce((total, ball) => {
    const normalized = ball.toLowerCase();

    if (normalized === "w") return total;

    if (normalized.includes("wd") || normalized.includes("nb")) {
      const runs = Number.parseInt(normalized, 10);
      return total + (Number.isNaN(runs) ? 1 : runs);
    }

    const runs = Number.parseInt(normalized, 10);
    return total + (Number.isNaN(runs) ? 0 : runs);
  }, 0);
}

export function Scoreboard({ score }: { score: ScoreboardScore }) {
  const overRuns = getOverRuns(score.recentBalls);
  const totalOvers = score.totalOvers ?? 20;

  const [completedOvers, ballsInOver = 0] = score.overs.split(".").map(Number);

  const progress =
    totalOvers > 0
      ? Math.min(
          ((completedOvers * 6 + ballsInOver) / (totalOvers * 6)) * 100,
          100,
        )
      : 0;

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
        <div className="score-batting">
          <span className="score-team">{score.battingTeam}</span>
          <strong>
            {score.runs}/{score.wickets}
          </strong>
        </div>

        {score.bowlingTeam && (
          <div className="score-bowling">
            <span className="score-team">{score.bowlingTeam}</span>
            <small>Bowling</small>
          </div>
        )}

        <div className="score-stats">
          <span>
            OVERS
            <strong>
              {score.overs} / {totalOvers}
            </strong>
          </span>

          <span>
            RUN RATE<strong>{score.runRate}</strong>
          </span>
        </div>
      </div>

      <div className="score-progress">
        <span style={{ width: `${progress}%` }} />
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
              <b>
                {b.name}
                {b.isOnStrike ? "*" : ""}
              </b>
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
            <span>THIS OVER · {score.recentBalls.length}</span>
            <span>{overRuns} runs</span>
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
