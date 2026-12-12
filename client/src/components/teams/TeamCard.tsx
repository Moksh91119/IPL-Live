import type { Team } from "../../types";
import { TeamBadge } from "../common/TeamBadge";
export function TeamCard({
  team,
  followed,
  onToggle,
  disabled = false,
}: {
  team: Team;
  followed: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <article className="team-card">
      <div className="team-card-title">
        <TeamBadge code={team.code} />
        <div>
          <h3>{team.name}</h3>
          <p>
            {team.titles} {team.titles === 1 ? "title" : "titles"} ·{" "}
            {team.captain}
          </p>
        </div>
        <button
          className={`follow-button ${followed ? "following" : ""}`}
          onClick={onToggle}
          disabled={disabled}
          aria-pressed={followed}
          aria-label={`${followed ? "Unfollow" : "Follow"} ${team.name}`}
          type="button"
        >
          {followed ? "Following" : "Follow"}
        </button>
      </div>
      {followed && (
        <>
          <div className="team-stats">
            <div>
              <span>TITLES</span>
              <strong>{team.titles}</strong>
            </div>
            <div>
              <span>RECORD</span>
              <strong>{team.record}</strong>
            </div>
            <div>
              <span>POINTS</span>
              <strong>{team.points}</strong>
            </div>
          </div>
          <ul className="team-facts">
            <li>
              <span>Captain</span>
              <b>{team.captain}</b>
            </li>
            <li>
              <span>Head coach</span>
              <b>{team.headCoach}</b>
            </li>
            <li>
              <span>Home ground</span>
              <b>{team.homeGround}</b>
            </li>
          </ul>
        </>
      )}
    </article>
  );
}
