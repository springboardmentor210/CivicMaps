import { MapPin, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DEFAULT_MAP_CENTER,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
} from '../../data/sampleIssues';
import { submitIssue } from '../../services/issueService';
import type { GeoCoordinates, IssueCategory, IssuePriority } from '../../types/civicmaps';
import FormField from '../common/FormField';
import IntegrationNotice from '../common/IntegrationNotice';
import CommunityMap from '../maps/CommunityMap';
import IssuePriorityBadge from './IssuePriorityBadge';

interface FormErrors {
  title?: string;
  category?: string;
  priority?: string;
  location?: string;
  description?: string;
  image?: string;
}

export default function ReportIssueForm() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Roads & Potholes');
  const [priority, setPriority] = useState<IssuePriority | ''>('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [coordinates, setCoordinates] = useState<GeoCoordinates>(DEFAULT_MAP_CENTER);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState<{
    message: string;
    endpointHint?: string;
    payloadPreview?: unknown;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      e.target.value = '';
      setErrors((prev) => ({
        ...prev,
        image: 'Please upload a JPG, PNG, or WebP image file.',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      e.target.value = '';
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5 MB or less.',
      }));
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setImageFile(null);
    setImagePreviewUrl(null);
  };

  const handleReplaceImage = () => {
    fileInputRef.current?.click();
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Please enter a concise issue title.';
    } else if (title.trim().length < 5) {
      nextErrors.title = 'Issue title should be at least 5 characters.';
    }

    if (!priority) {
      nextErrors.priority = 'Please select an issue priority.';
    }

    if (!location.trim()) {
      nextErrors.location = 'Please provide a street address, landmark, or area.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Please describe the issue so crews know what to inspect.';
    } else if (description.trim().length < 15) {
      nextErrors.description = 'Description must be at least 15 characters.';
    }

    if (!imageFile) {
      nextErrors.image = 'Uploading a photo of the damage is required before submitting.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmissionNotice(null);

    if (!validate() || !priority || !imageFile) return;

    setSubmitting(true);
    try {
      const result = await submitIssue({
        title,
        description,
        category,
        priority,
        location,
        coordinates,
        imageFile,
      });

      setSubmissionNotice({
        message: result.message,
        endpointHint: result.endpointHint,
        payloadPreview: result.payloadPreview,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setTitle('');
    setCategory('Roads & Potholes');
    setPriority('');
    setLocation('');
    setDescription('');
    setCoordinates(DEFAULT_MAP_CENTER);
    handleRemoveImage();
    setErrors({});
    setSubmissionNotice(null);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <FormField
          id="issue-title"
          label="Issue Title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
          }}
          placeholder="e.g., Deep pothole near main bus stop"
          error={errors.title}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            as="select"
            id="issue-category"
            label="Category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value as IssueCategory)}
            options={ISSUE_CATEGORIES.map((c) => ({ label: c, value: c }))}
          />

          <div className="space-y-1.5">
            <FormField
              as="select"
              id="issue-priority"
              label="Priority"
              required
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value as IssuePriority | '');
                if (errors.priority) setErrors((p) => ({ ...p, priority: undefined }));
              }}
              options={[
                { label: 'Select priority level', value: '' },
                ...ISSUE_PRIORITIES.map((p) => ({ label: p, value: p })),
              ]}
              error={errors.priority}
            />
            {priority && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">Selected:</span>
                <IssuePriorityBadge priority={priority} compact />
              </div>
            )}
          </div>
        </div>

        <FormField
          id="issue-location"
          label="Location / Area"
          required
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
          }}
          placeholder="e.g., Main Street, Downtown"
          error={errors.location}
        />

        <FormField
          as="textarea"
          id="issue-description"
          label="Description"
          required
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
          }}
          placeholder="Describe the exact location, severity, and any safety hazards..."
          helperText={`${description.trim().length} characters · Minimum 15 characters recommended`}
          error={errors.description}
        />

        <div>
          <label
            htmlFor="issue-image-upload"
            className="block text-sm font-semibold text-slate-900 mb-1.5"
          >
            Damage Image<span className="text-red-500 ml-0.5">*</span>
          </label>

          <input
            ref={fileInputRef}
            id="issue-image-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="sr-only"
          />

          {!imagePreviewUrl ? (
            <label
              htmlFor="issue-image-upload"
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
                errors.image
                  ? 'border-red-400 bg-red-50/40 hover:border-red-500'
                  : 'border-slate-300 hover:border-[#2052FF] bg-slate-50/60 hover:bg-[#EEF2FF]/35'
              }`}
            >
              <UploadCloud
                className={`w-7 h-7 mb-2 ${errors.image ? 'text-red-500' : 'text-[#2052FF]'}`}
              />
              <span className="text-sm font-semibold text-slate-800">
                Click to upload a photo of the damage
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                Required · JPG, PNG, or WebP up to 5 MB
              </span>
            </label>
          ) : (
            <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100">
              <img
                src={imagePreviewUrl}
                alt="Uploaded damage preview"
                className="w-full h-48 object-cover"
              />
              <div className="p-2.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 truncate">
                  {imageFile?.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleReplaceImage}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2052FF] hover:text-[#1842D8] px-2 py-1 rounded-lg hover:bg-[#EEF2FF] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}
          {errors.image && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.image}
            </p>
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {submitting ? 'Preparing Submission...' : 'Submit Issue Report'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
          >
            Clear Form
          </button>
        </div>

        {submissionNotice && (
          <div className="space-y-2.5 pt-1">
            <IntegrationNotice
              title="Ready for Backend Submission (Integration Pending)"
              message={submissionNotice.message}
              endpointHint={submissionNotice.endpointHint}
              onDismiss={() => setSubmissionNotice(null)}
            />
            {submissionNotice.payloadPreview !== undefined &&
              submissionNotice.payloadPreview !== null && (
                <pre className="rounded-xl bg-slate-900 text-slate-100 p-3 text-[11px] font-mono-tabular overflow-x-auto">
                  {JSON.stringify(submissionNotice.payloadPreview, null, 2)}
                </pre>
              )}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col gap-3">
        <div>
          <h2 className="font-display font-bold text-base text-slate-950 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2052FF]" />
            <span>Pin Location on Map</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click anywhere on the map or drag the blue pin to mark the exact issue coordinates.
          </p>
        </div>

        <CommunityMap
          pickLocationMode
          pickedCoordinates={coordinates}
          onPickCoordinates={setCoordinates}
          heightClassName="h-[340px] lg:h-[400px]"
          showLegend={false}
        />

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-600">Selected Coordinates</span>
          <span className="font-mono-tabular font-semibold text-slate-900">
            {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
          </span>
        </div>
      </div>
    </form>
  );
}
