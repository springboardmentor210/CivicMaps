
import { MapPin, Trash2, UploadCloud } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  DEFAULT_MAP_CENTER,
  ISSUE_CATEGORIES,
} from '../../data/sampleIssues';
import { submitIssue } from '../../services/issueService';
import type { GeoCoordinates, IssueCategory } from '../../types/civicmaps';
import FormField from '../common/FormField';
import IntegrationNotice from '../common/IntegrationNotice';
import CommunityMap from '../maps/CommunityMap';

interface FormErrors {
  title?: string;
  location?: string;
  description?: string;
  image?: string;
}

interface SelectedImage {
  file: File;
  url: string;
}

export default function ReportIssueForm() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Roads & Potholes');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [coordinates, setCoordinates] =
    useState<GeoCoordinates>(DEFAULT_MAP_CENTER);

  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [submissionNotice, setSubmissionNotice] = useState<{
    title: string;
    message: string;
    endpointHint?: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const newImages: SelectedImage[] = [];
    let errorMessage = '';

    for (const file of files) {
      if (selectedImages.length + newImages.length >= 4) {
        errorMessage = 'You can upload a maximum of 4 images.';
        break;
      }

      if (!allowedTypes.includes(file.type)) {
        errorMessage = 'Only JPG, PNG, or WebP images are allowed.';
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        errorMessage = 'Each image must be 5 MB or less.';
        continue;
      }

      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);
      newImages.push({ file, url });
    }

    if (newImages.length > 0) {
      setSelectedImages((prev) => [...prev, ...newImages]);
    }

    setErrors((prev) => ({
      ...prev,
      image: errorMessage || undefined,
    }));

    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    const image = selectedImages[index];

    if (image) {
      URL.revokeObjectURL(image.url);
      previewUrlsRef.current = previewUrlsRef.current.filter(
        (url) => url !== image.url,
      );
    }

    setSelectedImages((prev) =>
      prev.filter((_, imageIndex) => imageIndex !== index),
    );

    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a concise issue title.';
    } else if (title.trim().length < 5) {
      nextErrors.title = 'Issue title should be at least 5 characters.';
    } else if (title.trim().length > 120) {
      nextErrors.title = 'Issue title cannot exceed 120 characters.';
    }

    if (!location.trim()) {
      nextErrors.location =
        'Please provide a street address, landmark, or area.';
    } else if (location.trim().length > 300) {
      nextErrors.location = 'Location cannot exceed 300 characters.';
    }

    if (!description.trim()) {
      nextErrors.description =
        'Please describe the issue so crews know what to inspect.';
    } else if (description.trim().length < 15) {
      nextErrors.description =
        'Description must be at least 15 characters.';
    } else if (description.trim().length > 2000) {
      nextErrors.description =
        'Description cannot exceed 2000 characters.';
    }

    if (selectedImages.length < 2) {
      nextErrors.image = 'Please upload at least 2 images.';
    } else if (selectedImages.length > 4) {
      nextErrors.image = 'You can upload a maximum of 4 images.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmissionNotice(null);

    if (!validate()) return;

    setSubmitting(true);

    try {
      const result = await submitIssue({
        title,
        description,
        category,
        location,
        coordinates,
        imageFiles: selectedImages.map((image) => image.file),
      });

      setSubmissionNotice({
        title:
          result.status === 'success'
            ? 'Report Submitted Successfully'
            : 'Report Submission Failed',
        message: result.message,
        endpointHint: result.endpointHint,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];

    setTitle('');
    setCategory('Roads & Potholes');
    setLocation('');
    setDescription('');
    setCoordinates(DEFAULT_MAP_CENTER);
    setSelectedImages([]);
    setErrors({});
    setSubmissionNotice(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <FormField
          id="issue-title"
          label="Issue Title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
          placeholder="e.g., Deep pothole near main bus stop"
          error={errors.title}
        />

        <FormField
          as="select"
          id="issue-category"
          label="Category"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value as IssueCategory)}
          options={ISSUE_CATEGORIES.map((item) => ({
            label: item,
            value: item,
          }))}
        />

        <FormField
          id="issue-location"
          label="Location / Area"
          required
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            if (errors.location) {
              setErrors((prev) => ({ ...prev, location: undefined }));
            }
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
            if (errors.description) {
              setErrors((prev) => ({
                ...prev,
                description: undefined,
              }));
            }
          }}
          placeholder="Describe the exact location, severity, and any safety hazards..."
          helperText={`${description.trim().length} characters · Minimum 15 characters`}
          error={errors.description}
        />

        <div>
          <label
            htmlFor="issue-image-upload"
            className="block text-sm font-semibold text-slate-900 mb-1.5"
          >
            Damage Images <span className="text-red-500">*</span>
          </label>

          <p className="text-xs text-slate-500 mb-2">
            Upload 2–4 images. JPG, PNG, or WebP. Maximum 5 MB per image.
          </p>

          <input
            ref={fileInputRef}
            id="issue-image-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            disabled={selectedImages.length >= 4}
            className="sr-only"
          />

          {selectedImages.length < 4 && (
            <label
              htmlFor="issue-image-upload"
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
                errors.image
                  ? 'border-red-400 bg-red-50/40 hover:border-red-500'
                  : 'border-slate-300 hover:border-[#2052FF] bg-slate-50/60 hover:bg-[#EEF2FF]/35'
              }`}
            >
              <UploadCloud
                className={`w-7 h-7 mb-2 ${
                  errors.image ? 'text-red-500' : 'text-[#2052FF]'
                }`}
              />
              <span className="text-sm font-semibold text-slate-800">
                Click to upload damage images
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                {selectedImages.length}/4 images selected
              </span>
            </label>
          )}

          {selectedImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 mt-3">
              {selectedImages.map((image, index) => (
                <div
                  key={image.url}
                  className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100"
                >
                  <img
                    src={image.url}
                    alt={`Damage preview ${index + 1}`}
                    className="w-full h-36 object-cover"
                  />

                  <div className="p-2 bg-white flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {image.file.name}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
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
            {submitting ? 'Submitting Report...' : 'Submit Issue Report'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
          >
            Clear Form
          </button>
        </div>

        {submissionNotice && (
          <div className="pt-1">
            <IntegrationNotice
              title={submissionNotice.title}
              message={submissionNotice.message}
              endpointHint={submissionNotice.endpointHint}
              onDismiss={() => setSubmissionNotice(null)}
            />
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
            Click anywhere on the map or drag the blue pin to mark the exact
            issue coordinates.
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
          <span className="font-medium text-slate-600">
            Selected Coordinates
          </span>

          <span className="font-mono-tabular font-semibold text-slate-900">
            {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
          </span>
        </div>
      </div>
    </form>
  );
}
