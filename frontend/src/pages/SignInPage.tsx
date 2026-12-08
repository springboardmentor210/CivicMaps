import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import FormField from '../components/common/FormField';
import IntegrationNotice from '../components/common/IntegrationNotice';
import { loginUser } from '../services/authService';

interface SignInErrors {
  email?: string;
  password?: string;
}

export default function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<SignInErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [integrationNotice, setIntegrationNotice] = useState<{
    message: string;
    endpointHint?: string;
  } | null>(null);

  const validate = (): boolean => {
    const next: SignInErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIntegrationNotice(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await loginUser({ email: email.trim(), password, rememberMe });
      setIntegrationNotice({
        message: result.message,
        endpointHint: result.endpointHint,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen auth-gradient-bg relative flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[440px] lg:w-auto lg:max-w-none lg:absolute lg:top-5 lg:left-6 mb-3 lg:mb-0">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 hover:bg-white text-slate-700 hover:text-[#2052FF] text-xs sm:text-sm font-semibold shadow-xs border border-white/90 transition-colors focus-visible:outline-2 focus-visible:outline-[#2052FF]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-xl border border-white/80 px-7 py-7 sm:px-9 sm:py-8">
        <div className="text-center mb-5">
          <BrandLogo to="/" size="lg" />
        </div>

        <div className="mb-5">
          <h1 className="font-display font-bold text-2xl sm:text-[28px] text-slate-950 leading-tight">
            Sign in
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Welcome back. Sign in to continue.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <FormField
            id="signin-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="Enter your email"
            error={errors.email}
            compact
          />

          <FormField
            id="signin-password"
            label="Password"
            autoComplete="current-password"
            enablePasswordToggle
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            placeholder="Enter your password"
            error={errors.password}
            compact
          />

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <label className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#2052FF] focus:ring-[#2052FF]"
              />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-[#2052FF] hover:underline whitespace-nowrap"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Validating...' : 'Sign in'}
          </button>
        </form>

        {integrationNotice && (
          <div className="mt-4">
            <IntegrationNotice
              message={integrationNotice.message}
              endpointHint={integrationNotice.endpointHint}
              action={
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2052FF] hover:bg-[#1842D8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Open Frontend Preview Dashboard
                </button>
              }
            />
          </div>
        )}

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400 font-medium">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <p className="text-center text-xs sm:text-sm text-slate-500">
          Don’t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#2052FF] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
