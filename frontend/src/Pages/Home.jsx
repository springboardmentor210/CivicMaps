import { useEffect, useState } from "react";
import DashboardLayout from "../Components/Common/DashboardLayout";
import StatCard from "../Components/Common/StatCard";
import WelcomeBanner from "../Components/Common/WelcomeBanner";
import CommunityMap from "../Components/Map/CommunityMap";
import { getIssueSummary } from "../services/issueService";
import "./Home.css";

export default function Home({ user, onLogout }) {
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getIssueSummary(controller.signal)
      .then(setSummary)
      .catch((error) => {
        if (error.name !== "AbortError") setSummaryError(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <DashboardLayout user={user} onLogout={onLogout} className="dashboard-home-content">
      <section className="dashboard-left">
        <WelcomeBanner />
        <section className="dashboard-stats" aria-label="Issue summary" aria-live="polite">
          <StatCard title="Total Issues" value={summary?.total ?? "—"} tone="red" symbol="!" />
          <StatCard title="In Progress" value={summary?.inProgress ?? "—"} tone="yellow" symbol="◷" />
          <StatCard title="Resolved" value={summary?.resolved ?? "—"} tone="green" symbol="✓" />
        </section>
        {summaryError && <p className="dashboard-data-message" role="status">Issue totals will appear when the issue service is available.</p>}
        <section id="community-map" className="dashboard-map-card" aria-label="Community map">
          <CommunityMap />
        </section>
      </section>
    </DashboardLayout>
  );
}
