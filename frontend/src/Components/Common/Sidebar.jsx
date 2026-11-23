import { NavLink } from "react-router-dom";

const primaryLinks = [
  { label: "Home", to: "/home" },
  { label: "Reported Issues", to: "/dashboard/reports" },
  { label: "My Reports", to: "/dashboard/my-reports" },
  { label: "Notifications", to: "/dashboard/notifications" },
];
const secondaryLinks = [
  { label: "Settings", to: "/dashboard/settings" },
  { label: "Help & Support", to: "/dashboard/help" },
];

function RouteLinks({ links }) {
  return links.map(({ label, to }) => <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>{label}</NavLink>);
}

export default function Sidebar() {
  return <aside className="dashboard-sidebar"><nav className="sidebar-navigation" aria-label="Dashboard navigation"><RouteLinks links={primaryLinks} /><div className="sidebar-secondary"><RouteLinks links={secondaryLinks} /></div></nav></aside>;
}
