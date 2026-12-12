export function Header({
  username,
  onLogout,
}: {
  username: string;
  onLogout: () => void;
}) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        IPL Live <span className="live-pill">Stream live</span>
      </div>
      <div className="topbar-user">
        <span className="avatar">{username.charAt(0).toUpperCase()}</span>
        <span>{username}</span>
        <button className="logout-button" onClick={onLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
