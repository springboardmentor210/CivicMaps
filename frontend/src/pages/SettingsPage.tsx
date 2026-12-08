import { User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import FormField from '../components/common/FormField';
import IntegrationNotice from '../components/common/IntegrationNotice';
import PageHeader from '../components/common/PageHeader';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';
import { updateUserPreferences, updateUserProfile } from '../services/userService';
import type { NotificationPreferences, UserProfile } from '../types/civicmaps';

interface ProfileErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  location?: string;
}

export default function SettingsPage() {
  const { user, preferences, updateLocalPreviewProfile, updateLocalPreviewPreferences } =
    useCivicSession();

  const [profileForm, setProfileForm] = useState<UserProfile>(user);
  const [prefForm, setPrefForm] = useState<NotificationPreferences>(preferences);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{
    message: string;
    endpointHint?: string;
  } | null>(null);
  const [prefNotice, setPrefNotice] = useState<{
    message: string;
    endpointHint?: string;
  } | null>(null);

  const validateProfile = (): boolean => {
    const next: ProfileErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!profileForm.firstName.trim()) next.firstName = 'First name is required.';
    if (!profileForm.lastName.trim()) next.lastName = 'Last name is required.';
    if (!profileForm.email.trim()) {
      next.email = 'Email is required.';
    } else if (!emailPattern.test(profileForm.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!profileForm.location.trim()) next.location = 'Neighborhood or city is required.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);
    if (!validateProfile()) return;

    setSavingProfile(true);
    try {
      const updated: UserProfile = {
        ...profileForm,
        avatarInitials: `${profileForm.firstName.charAt(0)}${profileForm.lastName.charAt(0)}`.toUpperCase(),
      };
      updateLocalPreviewProfile(updated);
      const res = await updateUserProfile(updated);
      setProfileNotice({
        message: res.message,
        endpointHint: res.endpointHint,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTogglePreference = async (key: keyof NotificationPreferences) => {
    const nextPrefs = { ...prefForm, [key]: !prefForm[key] };
    setPrefForm(nextPrefs);
    updateLocalPreviewPreferences(nextPrefs);
    const res = await updateUserPreferences(nextPrefs);
    setPrefNotice({
      message: res.message,
      endpointHint: res.endpointHint,
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          title="Settings"
          subtitle="Manage your CivicMaps profile details and notification preferences."
        />

        {/* Profile Information */}
        <form
          onSubmit={handleSaveProfile}
          noValidate
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-full bg-[#2052FF] text-white font-display font-bold text-base flex items-center justify-center shrink-0">
              {profileForm.firstName || profileForm.lastName ? (
                <>
                  {profileForm.firstName.charAt(0)}
                  {profileForm.lastName.charAt(0)}
                </>
              ) : (
                <User className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-slate-950">
                Profile Information
              </h2>
              <p className="text-xs text-slate-500">{profileForm.role || 'Account Profile'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="settings-first-name"
              label="First Name"
              required
              placeholder="Enter first name"
              value={profileForm.firstName}
              onChange={(e) => {
                setProfileForm({ ...profileForm, firstName: e.target.value });
                if (errors.firstName) setErrors((p) => ({ ...p, firstName: undefined }));
              }}
              error={errors.firstName}
            />
            <FormField
              id="settings-last-name"
              label="Last Name"
              required
              placeholder="Enter last name"
              value={profileForm.lastName}
              onChange={(e) => {
                setProfileForm({ ...profileForm, lastName: e.target.value });
                if (errors.lastName) setErrors((p) => ({ ...p, lastName: undefined }));
              }}
              error={errors.lastName}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="settings-email"
              label="Email"
              type="email"
              required
              placeholder="Enter email address"
              value={profileForm.email}
              onChange={(e) => {
                setProfileForm({ ...profileForm, email: e.target.value });
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              error={errors.email}
            />
            <FormField
              id="settings-location"
              label="Default Area / Location"
              required
              placeholder="Enter neighborhood or city"
              value={profileForm.location}
              onChange={(e) => {
                setProfileForm({ ...profileForm, location: e.target.value });
                if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
              }}
              error={errors.location}
            />
          </div>

          <FormField
            as="textarea"
            id="settings-bio"
            label="Community Bio"
            rows={3}
            placeholder="Share a short bio about your community interests..."
            value={profileForm.bio}
            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
          />

          <div className="pt-1 flex items-center justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {savingProfile ? 'Validating...' : 'Save Profile Changes'}
            </button>
          </div>

          {profileNotice && (
            <IntegrationNotice
              message={profileNotice.message}
              endpointHint={profileNotice.endpointHint}
              onDismiss={() => setProfileNotice(null)}
            />
          )}
        </form>

        {/* Notification Preferences */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="font-display font-bold text-base text-slate-950">
              Notification Preferences
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose how you receive updates about issues in your neighborhood.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {(
              [
                {
                  key: 'emailStatusUpdates',
                  title: 'Report Status Updates',
                  description: 'Notify me when my submitted issues move to In Progress or Resolved.',
                },
                {
                  key: 'communityAreaAlerts',
                  title: 'Neighborhood Issue Alerts',
                  description: 'Receive alerts for newly reported high-priority issues near my location.',
                },
                {
                  key: 'weeklySummaryDigest',
                  title: 'Weekly Community Digest',
                  description: 'A weekly summary of resolved civic issues across your area.',
                },
                {
                  key: 'pushNotifications',
                  title: 'In-App Notifications',
                  description: 'Show real-time unread counters and comment alerts inside CivicMaps.',
                },
              ] as const
            ).map((item) => {
              const enabled = prefForm[item.key];
              return (
                <div
                  key={item.key}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={item.title}
                    onClick={() => void handleTogglePreference(item.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      enabled ? 'bg-[#2052FF]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {prefNotice && (
            <IntegrationNotice
              message={prefNotice.message}
              endpointHint={prefNotice.endpointHint}
              onDismiss={() => setPrefNotice(null)}
            />
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
