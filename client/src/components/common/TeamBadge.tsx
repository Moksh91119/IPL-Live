export function TeamBadge({
  code,
  large = false,
}: {
  code: string;
  large?: boolean;
}) {
  return (
    <span className={`team-badge ${large ? "team-badge--large" : ""}`}>
      {code}
    </span>
  );
}
