export default function NotificationPanel() {
  return (
    <section className="surface-panel notification-panel">
      <div className="panel-heading">
        <div className="panel-title"><span className="heading-icon">♧</span><h2>Notifications</h2></div>
        <button type="button" className="text-action">View All →</button>
      </div>
      <div className="empty-state">
        <span className="empty-state-icon">♧</span>
        <p>No notifications yet</p>
        <small>Updates about your reports will appear here.</small>
      </div>
    </section>
  );
}
