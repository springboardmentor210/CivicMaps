import { useState } from "react";
import { Link } from "react-router-dom";

export default function Topbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.name || "CivicMaps member";
  const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <header className="dashboard-topbar">
      <Link className="dashboard-brand" to="/home">Civic<span>Maps</span></Link>
      <label className="dashboard-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.1"/><path d="m16 16 5 5"/></svg>
        <input type="search" placeholder="Search for a location, issue, or area…" aria-label="Search CivicMaps" />
      </label>
      <div className="dashboard-profile">
        <button className="profile-avatar" type="button" aria-label="Open account menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {user?.avatar ? <img src={user.avatar} alt="" /> : initials}
        </button>
        {menuOpen && <div className="dashboard-profile-menu">
          <div className="profile-name">{name}</div>
          {user?.email && <div className="profile-detail">{user.email}</div>}
          {user?.location && <div className="profile-detail">{user.location}</div>}
          <button type="button" className="logout-button" onClick={onLogout}>Sign out</button>
        </div>}
      </div>
    </header>
  );
}
