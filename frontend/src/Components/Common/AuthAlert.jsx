export default function AuthAlert({ tone = "error", children, role }) {
  if (!children) return null;
  return <p className={`auth-alert ${tone}`} role={role || (tone === "error" ? "alert" : "status")}>{children}</p>;
}
