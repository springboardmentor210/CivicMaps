export default function StatCard({ title, value = "—", tone, symbol }) {
  return <article className="dashboard-stat"><span className={`stat-symbol ${tone}`} aria-hidden="true">{symbol}</span><div><p>{title}</p><strong>{value}</strong></div></article>;
}
