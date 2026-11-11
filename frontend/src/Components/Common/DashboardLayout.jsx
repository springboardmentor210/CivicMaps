import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ user, onLogout, children, className = "" }) {
  return (
    <div className="dashboard-page">
      <Topbar user={user} onLogout={onLogout} />
      <div className="dashboard-shell">
        <Sidebar />
        <main className={`dashboard-content ${className}`}>{children}</main>
      </div>
    </div>
  );
}
