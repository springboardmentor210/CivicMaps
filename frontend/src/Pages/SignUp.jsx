import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../Components/Common/AuthLayout";
import AuthAlert from "../Components/Common/AuthAlert";
import AuthSubmitButton from "../Components/Common/AuthSubmitButton";
import FormField from "../Components/Common/FormField";
import PasswordField from "../Components/Common/PasswordField";
import { signUpRequest } from "../services/authService";

const initialForm = { firstName: "", lastName: "", email: "", location: "", password: "", confirmPassword: "" };

export default function SignUp() {
  const [form, setForm] = useState(initialForm);
  const [coordinates, setCoordinates] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "", form: "" }));
    if (name === "location") {
      setCoordinates(null);
      setLocationMessage("");
    }
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Location is not supported by this browser. Enter your location manually.");
      return;
    }
    setLocationLoading(true);
    setLocationMessage("Requesting your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = { latitude: coords.latitude, longitude: coords.longitude };
        setCoordinates(position);
        setForm((current) => ({ ...current, location: `${position.latitude.toFixed(5)}, ${position.longitude.toFixed(5)}` }));
        setErrors((current) => ({ ...current, location: "", form: "" }));
        setLocationMessage("Current location added. You can edit it if needed.");
        setLocationLoading(false);
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow location access in your browser, or enter it manually."
          : error.code === error.TIMEOUT
            ? "Location request timed out. Try again or enter it manually."
            : "Could not access your location. Check your browser permission or enter it manually.";
        setLocationMessage(message);
        setLocationLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "Enter your first name.";
    if (!form.lastName.trim()) nextErrors.lastName = "Enter your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!form.location.trim()) nextErrors.location = "Enter your address or place name.";
    if (form.password.length < 8 || !/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      nextErrors.password = "Use at least 8 characters with uppercase, lowercase, and a number.";
    }
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const response = await signUpRequest({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        location: form.location.trim(),
        password: form.password,
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
      });
      navigate("/signin", { replace: true, state: { notice: response?.message || "Account created. Sign in to continue." } });
    } catch (requestError) {
      const apiErrors = requestError.details?.errors || {};
      setErrors({ ...apiErrors, form: requestError.message || "Registration failed. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Join CivicMaps and help your community take action."
      registration
      footer={<>Already have an account? <Link to="/signin">Sign in</Link></>}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthAlert>{errors.form}</AuthAlert>
        <div className="field-row">
          <FormField id="firstName" label="First name" autoComplete="given-name" value={form.firstName} onChange={updateField} required error={errors.firstName} />
          <FormField id="lastName" label="Last name" autoComplete="family-name" value={form.lastName} onChange={updateField} required error={errors.lastName} />
        </div>
        <div className="field-row">
          <FormField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={updateField} required error={errors.email} />
          <FormField id="location" label="Location" autoComplete="address-level2" placeholder="City, neighborhood, or address" value={form.location} onChange={updateField} required error={errors.location}>
            <button type="button" className="location-action" onClick={getCurrentLocation} disabled={locationLoading}>{locationLoading ? "Finding location…" : "Use my current location"}</button>
            {locationMessage && <p className="password-hint" role="status">{locationMessage}</p>}
          </FormField>
        </div>
        <div className="field-row">
          <div className="password-field-group">
            <PasswordField id="password" label="Password" value={form.password} onChange={updateField} autoComplete="new-password" error={errors.password} />
            <p className="password-hint">At least 8 characters, including uppercase, lowercase, and a number.</p>
          </div>
          <PasswordField id="confirmPassword" label="Confirm password" value={form.confirmPassword} onChange={updateField} autoComplete="new-password" error={errors.confirmPassword} />
        </div>
        <AuthSubmitButton loading={loading} loadingLabel="Creating account…">Create account</AuthSubmitButton>
      </form>
    </AuthLayout>
  );
}
