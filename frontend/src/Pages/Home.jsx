import { useEffect, useState } from "react";
import DashboardLayout from "../Components/Common/DashboardLayout";
import NotificationPanel from "../Components/Common/NotificationPanel";
import RecentIssues from "../Components/Common/RecentIssues";
import StatCard from "../Components/Common/StatCard";
import WelcomeBanner from "../Components/Common/WelcomeBanner";
import CommunityMap from "../Components/Map/CommunityMap";
import { useAuth } from "../context/AuthContext";
import { getIssueSummary } from "../services/issueService";

export default function Home() {
  const { token } = useAuth();
  const [summary, setSummary] = useState(null);
  const [summaryState, setSummaryState] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    getIssueSummary(token, controller.signal)
      .then((data) => { setSummary(data); setSummaryState("ready"); })
      .catch((error) => {
        if (error.name !== "AbortError") setSummaryState("unavailable");
      });
    return () => controller.abort();
  }, [token]);

  const value = (key) => summaryState === "loading" ? "…" : summary?.[key] ?? "—";
  return <DashboardLayout>
    <div className="dashboard-home">
      <section className="dashboard-primary">
        <WelcomeBanner />
        <section className="dashboard-stats" aria-label="Issue summary" aria-live="polite">
          <StatCard title="Total Issues" value={value("total")} tone="red" symbol="!" />
          <StatCard title="In Progress" value={value("inProgress")} tone="yellow" symbol="◷" />
          <StatCard title="Resolved" value={value("resolved")} tone="green" symbol="✓" />
        </section>
        <CommunityMap />
      </section>
      <aside className="dashboard-right-column" aria-label="Community updates">
        <NotificationPanel />
        <RecentIssues />
      </aside>
    </div>
  </DashboardLayout>;
}
