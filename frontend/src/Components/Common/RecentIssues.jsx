export default function RecentIssues() {
  return (
    <section className="surface-panel recent-panel">
      <div className="panel-heading">
        <h2>Recent Issues</h2>
        <button type="button" className="text-action">View All →</button>
      </div>
      <div className="empty-state recent-empty">
        <span className="empty-state-icon">⌖</span>
        <p>No reported issues yet</p>
        <small>Newly reported community issues will appear here.</small>
      </div>
    </section>
  );
}
