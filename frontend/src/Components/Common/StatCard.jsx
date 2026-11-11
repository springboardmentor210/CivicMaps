export default function StatCard({ title, value = "—", tone, symbol }) {
  return (
    <article className="dashboard-stat">
      <div className={`stat-symbol ${tone}-symbol`} aria-hidden="true">{symbol}</div>
      <div><p>{title}</p><h2>{value}</h2></div>
    </article>
  );
}
