import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import FormField from '../components/common/FormField';
import IntegrationNotice from '../components/common/IntegrationNotice';
import { registerUser } from '../services/authService';

interface SignUpErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  location?: string;
  password?: string;
  confirmPassword?: string;
}

export default function SignUpPage() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [integrationNotice, setIntegrationNotice] = useState<{
    message: string;
    endpointHint?: string;
  } | null>(null);

  const validate = (): boolean => {
    const next: SignUpErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!firstName.trim()) next.firstName = 'Required';
    if (!lastName.trim()) next.lastName = 'Required';

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!emailPattern.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }

    if (!location.trim()) {
      next.location = 'Neighborhood or city is required.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (!passwordPattern.test(password)) {
      next.password = 'Min 8 chars: uppercase, lowercase, and number required.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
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
      const result = await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        location: location.trim(),
        password,
      });

      setIntegrationNotice({
        message: result.message,
        endpointHint: result.endpointHint,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen auth-gradient-bg relative flex flex-col items-center justify-center p-2.5 sm:p-3">
      <div className="w-full max-w-[460px] lg:w-auto lg:max-w-none lg:absolute lg:top-5 lg:left-6 mb-2.5 lg:mb-0">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 hover:bg-white text-slate-700 hover:text-[#2052FF] text-xs sm:text-sm font-semibold shadow-xs border border-white/90 transition-colors focus-visible:outline-2 focus-visible:outline-[#2052FF]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="w-full max-w-[460px] bg-white rounded-3xl shadow-xl border border-white/80 px-6 py-4 sm:px-7 sm:py-4">
        <div className="text-center mb-2">
          <BrandLogo to="/" size="md" />
        </div>

        <div className="mb-2.5">
          <h1 className="font-display font-bold text-xl sm:text-[22px] text-slate-950 leading-tight">
            Create an account
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Join CivicMaps and start making a difference in your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-1.5">
          <div className="grid grid-cols-2 gap-2.5">
            <FormField
              id="signup-first-name"
              label="First Name"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (errors.firstName) setErrors((p) => ({ ...p, firstName: undefined }));
              }}
              placeholder="Enter your first name"
              error={errors.firstName}
              dense
            />
            <FormField
              id="signup-last-name"
              label="Last Name"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (errors.lastName) setErrors((p) => ({ ...p, lastName: undefined }));
              }}
              placeholder="Enter your last name"
              error={errors.lastName}
              dense
            />
          </div>

          <FormField
            id="signup-email"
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
            dense
          />

          <FormField
            id="signup-location"
            label="Location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
            }}
            placeholder="Enter your location"
            error={errors.location}
            dense
          />

          <FormField
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            enablePasswordToggle
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            placeholder="Create a password"
            helperText="At least 8 characters with one uppercase, one lowercase and one number."
            error={errors.password}
            dense
          />

          <FormField
            id="signup-confirm-password"
            label="Confirm Password"
            autoComplete="new-password"
            enablePasswordToggle
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: undefined }));
            }}
            placeholder="Confirm your password"
            error={errors.confirmPassword}
            dense
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-1 py-2 px-4 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Validating...' : 'Sign up'}
          </button>
        </form>

        {integrationNotice && (
          <div className="mt-2.5">
            <IntegrationNotice
              compact
              message={integrationNotice.message}
              endpointHint={integrationNotice.endpointHint}
              action={
                <button
                  type="button"
                  onClick={() => navigate('/signin')}
                  className="px-3 py-1 rounded-lg bg-[#2052FF] text-white text-xs font-semibold cursor-pointer"
                >
                  Back to Sign In
                </button>
              }
            />
          </div>
        )}

        <div className="my-2 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] text-slate-400 font-medium">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-[#2052FF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
