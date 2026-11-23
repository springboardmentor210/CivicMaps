import { useLocation } from "react-router-dom";
import DashboardLayout from "../Components/Common/DashboardLayout";

const sections = {
  "/dashboard/reports": "Reports",
  "/dashboard/my-reports": "My Reports",
  "/dashboard/notifications": "Notifications",
  "/dashboard/map": "Community Map",
  "/dashboard/settings": "Settings",
  "/dashboard/help": "Help & Support",
};

export default function DashboardSection() {
  const { pathname } = useLocation();
  return <DashboardLayout><section className="dashboard-placeholder"><h1>{sections[pathname]}</h1><p>This section is ready for its page and live backend data.</p></section></DashboardLayout>;
}
