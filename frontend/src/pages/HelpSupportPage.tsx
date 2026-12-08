import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import FormField from '../components/common/FormField';
import IntegrationNotice from '../components/common/IntegrationNotice';
import PageHeader from '../components/common/PageHeader';
import DashboardLayout from '../layouts/DashboardLayout';
import { submitSupportRequest } from '../services/userService';

const FAQ_ITEMS = [
  {
    q: 'How do I report a new community issue?',
    a: 'Select "Report an Issue" from the sidebar or dashboard banner, enter the title, category, priority, and description, click the interactive map to place the exact location pin, and attach a required photo before submitting.',
  },
  {
    q: 'What do Pending, In Progress, and Resolved statuses mean?',
    a: 'Pending means the issue has been submitted and is awaiting review. In Progress indicates a field crew or department has acknowledged and scheduled work. Resolved confirms the repair or cleanup has been completed.',  },
  {
    q: 'How accurate does the map pin need to be?',
    a: 'Click directly on the street corner, park entrance, or landmark on the Leaflet map, or drag the blue pin to refine coordinates before sending your report.',
  },
  {
    q: 'What photo formats are supported for issue reports?',
    a: 'You can attach JPG, PNG, or WebP photos up to 5 MB to help maintenance teams assess severity faster.',
  },
];

interface SupportErrors {
  subject?: string;
  message?: string;
}

export default function HelpSupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Reporting & Map Pinning');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<SupportErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ message: string; endpointHint?: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const next: SupportErrors = {};
    if (!subject.trim()) next.subject = 'Please enter a brief subject.';
    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters describing your question.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitSupportRequest({
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      setNotice({
        message: res.message,
        endpointHint: res.endpointHint,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          title="Help & Support"
          subtitle="Answers to common CivicMaps questions and a direct way to contact support."
        />

        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-[#2052FF]" />
            <h2 className="font-display font-bold text-base text-slate-950">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 hover:text-[#2052FF] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-[#2052FF]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed pr-6">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4"
        >
          <div>
            <h2 className="font-display font-bold text-base text-slate-950">Contact Support</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Need help with an existing report or account access? Send us a message.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="support-subject"
              label="Subject"
              required
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((p) => ({ ...p, subject: undefined }));
              }}
              placeholder="e.g., Duplicate report on Main Road"
              error={errors.subject}
            />
            <FormField
              as="select"
              id="support-category"
              label="Topic"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { label: 'Reporting & Map Pinning', value: 'Reporting & Map Pinning' },
                { label: 'Account & Profile', value: 'Account & Profile' },
                { label: 'Issue Status Update', value: 'Issue Status Update' },
                { label: 'Technical Feedback', value: 'Technical Feedback' },
              ]}
            />
          </div>

          <FormField
            as="textarea"
            id="support-message"
            label="Message"
            required
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
            }}
            placeholder="Share details about your issue or question..."
            error={errors.message}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Validating...' : 'Send Support Request'}
            </button>
          </div>

          {notice && (
            <IntegrationNotice
              message={notice.message}
              endpointHint={notice.endpointHint}
              onDismiss={() => setNotice(null)}
            />
          )}
        </form>
      </div>
    </DashboardLayout>
  );
}
