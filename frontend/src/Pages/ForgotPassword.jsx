import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../Components/Common/AuthLayout";
import AuthAlert from "../Components/Common/AuthAlert";
import AuthSubmitButton from "../Components/Common/AuthSubmitButton";
import FormField from "../Components/Common/FormField";
import PasswordField from "../Components/Common/PasswordField";
import { requestPasswordReset, resetPassword, verifyPasswordResetCode } from "../services/authService";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  async function runRequest(action) {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await action();
    } catch (requestError) {
      setError(requestError.message || "We could not complete that step. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function sendCode(event) {
    event.preventDefault();
    runRequest(async () => {
      await requestPasswordReset(email.trim().toLowerCase());
      setStep(2);
      setNotice("If that address is registered, a verification code has been sent. Check your inbox and spam folder.");
    });
  }

  function verifyCode(event) {
    event.preventDefault();
    runRequest(async () => {
      const response = await verifyPasswordResetCode({ email: email.trim().toLowerCase(), code: code.trim() });
      const token = response?.resetToken || response?.token;
      if (!token) throw new Error("The server did not return a password reset token.");
      setResetToken(token);
      setStep(3);
    });
  }

  function saveNewPassword(event) {
    event.preventDefault();
    if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Use at least 8 characters, including uppercase, lowercase, and a number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    runRequest(async () => {
      const response = await resetPassword({ resetToken, password });
      navigate("/signin", { replace: true, state: { notice: response?.message || "Your password was reset. Sign in with your new password." } });
    });
  }

  const titles = ["Reset your password", "Verify your email", "Choose a new password"];
  const descriptions = [
    "Enter the email address linked to your CivicMaps account.",
    `Enter the verification code sent to ${email}.`,
    "Choose a new password for your CivicMaps account.",
  ];

  return (
    <AuthLayout title={titles[step - 1]} description={descriptions[step - 1]} footer={<>Remember your password? <Link to="/signin">Sign in</Link></>}>
      <div className="reset-steps" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((item) => <span key={item} className={`reset-step ${step >= item ? "active" : ""}`} />)}
      </div>
      <AuthAlert tone="info">{notice}</AuthAlert>
      <AuthAlert>{error}</AuthAlert>

      {step === 1 && <form className="auth-form" onSubmit={sendCode}>
        <FormField id="reset-email" name="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <AuthSubmitButton loading={loading} loadingLabel="Sending code…">Send verification code</AuthSubmitButton>
      </form>}

      {step === 2 && <form className="auth-form" onSubmit={verifyCode}>
        <FormField id="reset-code" label="Verification code" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} required helpText="Check your inbox for the code. It should expire after a short time." inputProps={{ pattern: "[0-9]{6}", maxLength: 6 }} />
        <AuthSubmitButton loading={loading} loadingLabel="Verifying…" disabled={code.length !== 6}>Verify code</AuthSubmitButton>
        <button className="auth-text-button" type="button" disabled={loading} onClick={sendCode}>Resend code</button>
        <button className="auth-text-button" type="button" disabled={loading} onClick={() => { setStep(1); setError(""); setNotice(""); }}>Change email address</button>
      </form>}

      {step === 3 && <form className="auth-form" onSubmit={saveNewPassword}>
        <PasswordField id="new-password" label="New password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
        <PasswordField id="confirm-new-password" label="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
        <p className="password-hint">Use at least 8 characters, including uppercase, lowercase, and a number.</p>
        <AuthSubmitButton loading={loading} loadingLabel="Updating password…">Reset password</AuthSubmitButton>
      </form>}
    </AuthLayout>
  );
}
