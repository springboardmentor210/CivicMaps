import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../Components/Common/AuthLayout";
import AuthAlert from "../Components/Common/AuthAlert";
import AuthSubmitButton from "../Components/Common/AuthSubmitButton";
import FormField from "../Components/Common/FormField";
import PasswordField from "../Components/Common/PasswordField";
import { useAuth } from "../context/AuthContext";

export default function SignIn() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { signIn, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) return <Navigate to="/home" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn({ email: form.email.trim().toLowerCase(), password: form.password }, rememberMe);
      const destination = location.state?.from?.pathname || "/home";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue to your CivicMaps community."
      footer={<>New to CivicMaps? <Link to="/signup">Create an account</Link></>}
    >
      <AuthAlert tone="success">{location.state?.notice}</AuthAlert>
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthAlert>{error}</AuthAlert>
        <FormField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <PasswordField id="password" label="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        <div className="auth-options">
          <label className="remember-option"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label>
          <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        </div>
        <AuthSubmitButton loading={loading} loadingLabel="Signing in…">Sign in</AuthSubmitButton>
      </form>
    </AuthLayout>
  );
}
