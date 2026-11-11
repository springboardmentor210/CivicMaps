import { useState } from "react";
import { Link } from "react-router-dom";

export default function Topbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const displayName = user?.name || user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  return (
    <header className="dashboard-topbar">
      <Link className="dashboard-brand" to="/home" aria-label="CivicMaps home">Civic<span>Maps</span></Link>
      <label className="dashboard-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.1"/><path d="m16 16 5 5"/></svg>
        <input type="search" placeholder="Search for a location, issue, or area..." />
      </label>
      <div className="dashboard-profile">
        <button type="button" className="profile-avatar" onClick={() => setMenuOpen((open) => !open)} aria-label="Open profile menu" aria-expanded={menuOpen}>
          {user?.avatar ? <img src={user.avatar} alt="" /> : displayName ? displayName.charAt(0).toUpperCase() : <span aria-hidden="true">♙</span>}
        </button>
        {menuOpen && (
          <div className={`dashboard-profile-menu ${user ? "authenticated" : ""}`}>
            {user ? (
              <>
                <div className="profile-name">{displayName || user.email}</div>
                {user.email && <div className="profile-detail">{user.email}</div>}
                {user.location && <div className="profile-detail">{user.location}</div>}
                <button type="button" className="logout-button" onClick={() => onLogout?.()}>↪ &nbsp;Logout</button>
              </>
            ) : (
              <>
                <Link to="/signin" onClick={() => setMenuOpen(false)}>Sign In</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
