import { NavLink, useLocation } from "react-router-dom";

const primaryLinks = [
  { label: "Home", to: "/home" },
  { label: "Reported Issues", to: "/reported-issues" },
  { label: "My Reports", to: "/my-reports" },
  { label: "Notifications", to: "/notifications" },
];
const secondaryLinks = [
  { label: "Settings", to: "/settings" },
  { label: "Help & Support", to: "/help" },
];

function NavigationLinks({ links }) {
  const { pathname } = useLocation();
  return links.map(({ label, to }) => (
    <NavLink key={to} to={to} end={to === "/home"} className={({ isActive }) => `sidebar-link ${isActive || (to === "/home" && pathname === "/") ? "active" : ""}`}>
      {label}
    </NavLink>
  ));
}

export default function Sidebar() {
  return (
    <aside className="dashboard-sidebar">
      <nav className="sidebar-navigation" aria-label="Main navigation">
        <NavigationLinks links={primaryLinks} />
        <div className="sidebar-secondary"><NavigationLinks links={secondaryLinks} /></div>
      </nav>
    </aside>
  );
}
