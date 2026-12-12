import type { Team } from "../../types";

export type PreferenceField =
  | "*"
  | "captain"
  | "headCoach"
  | "homeGround"
  | "titles"
  | "wins"
  | "losses"
  | "points";

const options: { label: string; field: PreferenceField }[] = [
  { label: "Everything", field: "*" },
  { label: "Captain", field: "captain" },
  { label: "Head coach", field: "headCoach" },
  { label: "Home ground", field: "homeGround" },
  { label: "Titles", field: "titles" },
  { label: "Wins", field: "wins" },
  { label: "Losses", field: "losses" },
  { label: "Points", field: "points" },
];

const individualFields = options
  .map(({ field }) => field)
  .filter((field): field is Exclude<PreferenceField, "*"> => field !== "*");

export function TeamPreferences({
  team,
  selectedFields,
  onChange,
  disabled = false,
}: {
  team: Team;
  selectedFields: PreferenceField[];
  onChange: (fields: PreferenceField[]) => Promise<void>;
  disabled?: boolean;
}) {
  const everythingSelected = selectedFields.includes("*");

  function getNextFields(field: PreferenceField): PreferenceField[] {
    if (field === "*") {
      return everythingSelected ? individualFields : ["*"];
    }

    const selectedIndividualFields = everythingSelected
      ? individualFields
      : selectedFields;
    if (selectedIndividualFields.includes(field)) {
      const nextFields = selectedIndividualFields.filter(
        (selectedField) => selectedField !== field,
      );
      return nextFields.length > 0 ? nextFields : selectedIndividualFields;
    }

    return [...selectedIndividualFields, field];
  }

  return (
    <section className="preference-card">
      <div className="preference-facts">
        <span>• Home ground</span>
        <b>{team.homeGround}</b>
      </div>
      <p>Notify me about</p>
      <div className="preference-chips">
        {options.map(({ label, field }) => (
          <button
            key={field}
            className={
              field === "*"
                ? everythingSelected
                  ? "selected"
                  : ""
                : everythingSelected || selectedFields.includes(field)
                  ? "selected"
                  : ""
            }
            onClick={() => void onChange(getNextFields(field))}
            disabled={disabled}
            aria-pressed={
              field === "*"
                ? everythingSelected
                : everythingSelected || selectedFields.includes(field)
            }
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
