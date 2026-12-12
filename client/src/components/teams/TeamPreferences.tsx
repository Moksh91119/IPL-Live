import { useState } from "react";
import type { Team } from "../../types";
const options = [
  "Everything",
  "Captain",
  "Head coach",
  "Home ground",
  "Titles",
  "Wins",
  "Losses",
  "Points",
];
export function TeamPreferences({ team }: { team: Team }) {
  const [selected, setSelected] = useState(options);
  return (
    <section className="preference-card">
      <div className="preference-facts">
        <span>• Home ground</span>
        <b>{team.homeGround}</b>
      </div>
      <p>Notify me about</p>
      <div className="preference-chips">
        {options.map((option) => (
          <button
            key={option}
            className={selected.includes(option) ? "selected" : ""}
            onClick={() =>
              setSelected((current) =>
                option === "Everything"
                  ? current.length === options.length
                    ? []
                    : options
                  : current.includes(option)
                    ? current.filter((x) => x !== option && x !== "Everything")
                    : [...current.filter((x) => x !== "Everything"), option],
              )
            }
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}
