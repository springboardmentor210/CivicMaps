import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import FormField from '../components/common/FormField';
import IntegrationNotice from '../components/common/IntegrationNotice';
import { requestPasswordReset } from '../services/authService';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ message: string; endpointHint?: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(undefined);
    setSubmitting(true);
    try {
      const result = await requestPasswordReset({ email: email.trim() });
      setNotice({
        message: result.message,
        endpointHint: result.endpointHint,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen auth-gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-xl border border-white/80 px-7 py-8 sm:px-9">
        <div className="text-center mb-5">
          <BrandLogo to="/" size="lg" />
        </div>

        <div className="mb-5">
          <h1 className="font-display font-bold text-2xl text-slate-950 leading-tight">
            Reset password
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter the email linked to your CivicMaps account and we'll prepare a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="forgot-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(undefined);
            }}
            placeholder="Enter your email"
            error={error}
            compact
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Validating...' : 'Send Reset Link'}
          </button>
        </form>

        {notice && (
          <div className="mt-4">
            <IntegrationNotice message={notice.message} endpointHint={notice.endpointHint} />
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <Link
            to="/signin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2052FF] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign in</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
