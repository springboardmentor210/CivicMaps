import { Link } from "react-router-dom";

export default function RecentIssues({ issues = [], loading = false }) {
  return <section className="dashboard-panel recent-panel" aria-labelledby="recent-issues-title">
    <div className="panel-heading"><h2 id="recent-issues-title">Recent Issues</h2><Link to="/dashboard/reports">View All</Link></div>
    {loading ? <p className="panel-empty">Loading recent issues…</p> : issues.length === 0 ? <p className="panel-empty">No recent reports to show yet.</p> : <ul className="recent-issue-list">{issues.map((issue) => <li className="recent-issue-row" key={issue.id || issue._id || issue.title}><div className="recent-issue-copy"><h3>{issue.title}</h3><p>{issue.location}</p><span className={`issue-status ${String(issue.status).toLowerCase().replace(/\s+/g, "-")}`}>{issue.status}</span></div></li>)}</ul>}
  </section>;
}
