export default function AuthSubmitButton({ loading, loadingLabel, children, disabled = false }) {
  return (
    <button className="auth-submit" type="submit" disabled={disabled || loading}>
      {loading ? loadingLabel : children}
    </button>
  );
}
