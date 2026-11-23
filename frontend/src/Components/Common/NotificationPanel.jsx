import { Link } from "react-router-dom";

export default function NotificationPanel({ notifications = [], loading = false }) {
  return <section className="dashboard-panel notification-panel" aria-labelledby="notifications-title">
    <div className="panel-heading"><div className="panel-title"><span className="panel-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg></span><h2 id="notifications-title">Notifications</h2>{notifications.length > 0 && <span className="unread-count">{notifications.length} new</span>}</div><Link to="/dashboard/notifications">View All →</Link></div>
    {loading ? <p className="panel-empty">Loading notifications…</p> : notifications.length === 0 ? <p className="panel-empty">You’re all caught up. Updates about your reports will appear here.</p> : <ul className="panel-list">{notifications.map((notification) => <li key={notification.id}>{notification.title}</li>)}</ul>}
  </section>;
}
