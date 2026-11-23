import { Link } from "react-router-dom";

export default function AuthLayout({ title, description, children, footer, compact = false, registration = false }) {
  return (
    <div className={`auth-page ${registration ? "auth-page-registration" : ""}`}>
      <header className="auth-header">
        <Link to="/" className="brand-logo">Civic<span>Maps</span></Link>
        <Link className="auth-back-link" to="/">Back to home</Link>
      </header>
      <main className={`auth-card ${compact ? "auth-card-compact" : ""} ${registration ? "auth-card-registration" : ""}`}>
        <div className="auth-mark" aria-label="CivicMaps"><span>Civic</span><span>Maps</span></div>
        <h1>{title}</h1>
        {description && <p className="auth-description">{description}</p>}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </main>
      <p className="auth-legal">CivicMaps · Building better communities together</p>
    </div>
  );
}
