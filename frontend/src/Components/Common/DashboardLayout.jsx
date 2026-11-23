import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/", { replace: true });
  }

  return <div className="dashboard-page"><Topbar user={user} onLogout={handleSignOut} /><div className="dashboard-shell"><Sidebar /><main className="dashboard-content">{children}</main></div></div>;
}
