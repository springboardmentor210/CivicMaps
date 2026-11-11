import { useLocation } from "react-router-dom";
import DashboardLayout from "../Components/Common/DashboardLayout";
import "./Home.css";

const pageNames = {
  "/reported-issues": "Reported Issues",
  "/my-reports": "My Reports",
  "/notifications": "Notifications",
  "/settings": "Settings",
  "/help": "Help & Support",
};

export default function DashboardSection({ user, onLogout }) {
  const { pathname } = useLocation();
  return (
    <DashboardLayout user={user} onLogout={onLogout} className="dashboard-home-content">
      <section className="dashboard-placeholder">
        <h1>{pageNames[pathname]}</h1>
      </section>
    </DashboardLayout>
  );
}
