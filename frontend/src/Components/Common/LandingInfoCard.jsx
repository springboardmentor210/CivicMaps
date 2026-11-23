export default function LandingInfoCard({ number, title, body, variant = "feature" }) {
  if (variant === "step") {
    return (
      <article className="landing-step">
        <span>{number}</span>
        <div><h3>{title}</h3><p>{body}</p></div>
      </article>
    );
  }

  return (
    <article className="landing-feature">
      <span className="feature-number">{number}</span>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  );
}
