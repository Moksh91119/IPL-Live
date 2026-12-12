import { TEAM_CODES } from "../../utils/constants";
export function AuthBrandPanel() {
  return (
    <aside className="auth-brand">
      <div className="brand-name">IPL Live</div>
      <div className="brand-copy">
        <h1>
          Your team changes.
          <br />
          You know first.
        </h1>
        <p>
          Follow the franchises you care about, choose exactly which details
          matter, and get every update the moment it happens — even the ones you
          missed while away.
        </p>
      </div>
      <div className="brand-teams">
        {TEAM_CODES.map((code) => (
          <span key={code}>{code}</span>
        ))}
      </div>
    </aside>
  );
}
