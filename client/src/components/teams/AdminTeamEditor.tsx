import { useEffect, useState, type FormEvent } from "react";
import type { Team } from "../../types";
import { api } from "../../services/api";

type EditableFields = {
  captain: string;
  headCoach: string;
  homeGround: string;
  titles: number;
  wins: number;
  losses: number;
  points: number;
};

const emptyFields: EditableFields = {
  captain: "",
  headCoach: "",
  homeGround: "",
  titles: 0,
  wins: 0,
  losses: 0,
  points: 0,
};

export function AdminTeamEditor({
  teams,
  onUpdated,
}: {
  teams: Team[];
  onUpdated: (team: Team) => void;
}) {
  const [teamId, setTeamId] = useState(teams[0]?.id ?? "");
  const [fields, setFields] = useState<EditableFields>(emptyFields);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const selectedTeam = teams.find((team) => team.id === teamId);

  useEffect(() => {
    if (!selectedTeam) {
      setFields(emptyFields);
      return;
    }

    setFields({
      captain: selectedTeam.captain,
      headCoach: selectedTeam.headCoach,
      homeGround: selectedTeam.homeGround,
      titles: selectedTeam.titles,
      wins: selectedTeam.wins ?? 0,
      losses: selectedTeam.losses ?? 0,
      points: selectedTeam.points,
    });
  }, [teamId, selectedTeam]);

  function updateField<K extends keyof EditableFields>(
    key: K,
    value: EditableFields[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedTeam) return;

    const updates = Object.fromEntries(
      Object.entries(fields).filter(
        ([key, value]) => value !== selectedTeam[key as keyof Team],
      ),
    ) as Partial<EditableFields>;

    if (Object.keys(updates).length === 0) {
      setMessage("No changes to save.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await api.updateTeam(teamId, updates);
      const updated = response.team;

      onUpdated({
        id: updated._id,
        code: updated.short,
        name: updated.name,
        captain: updated.captain,
        headCoach: updated.headCoach,
        homeGround: updated.homeGround,
        titles: updated.titles,
        wins: updated.wins,
        losses: updated.losses,
        points: updated.points,
        record: `${updated.wins}–${updated.losses}`,
      });

      setMessage("Team updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to update team.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-editor panel">
      <div className="section-heading">
        <div>
          <h2>Admin · Manage teams</h2>
          <p>Update franchise information and season statistics.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Select team
          <select
            value={teamId}
            onChange={(event) => {
              setTeamId(event.target.value);
              setMessage("");
            }}
          >
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name} ({team.code})
              </option>
            ))}
          </select>
        </label>

        <div className="admin-fields">
          <label>
            Captain
            <input
              value={fields.captain}
              onChange={(e) => updateField("captain", e.target.value)}
              required
            />
          </label>

          <label>
            Head coach
            <input
              value={fields.headCoach}
              onChange={(e) => updateField("headCoach", e.target.value)}
              required
            />
          </label>

          <label>
            Home ground
            <input
              value={fields.homeGround}
              onChange={(e) => updateField("homeGround", e.target.value)}
              required
            />
          </label>

          {(["titles", "wins", "losses", "points"] as const).map((field) => (
            <label key={field}>
              {field.charAt(0).toUpperCase() + field.slice(1)}
              <input
                type="number"
                min="0"
                step="1"
                value={fields[field]}
                onChange={(e) => updateField(field, Number(e.target.value))}
                required
              />
            </label>
          ))}
        </div>

        <button type="submit" disabled={saving || !selectedTeam}>
          {saving ? "Saving..." : "Save team changes"}
        </button>

        {message && (
          <p className="admin-message" role="status">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
