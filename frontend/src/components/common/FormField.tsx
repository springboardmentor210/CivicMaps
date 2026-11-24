import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface BaseFieldProps {
  label: string;
  id: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  compact?: boolean;
  dense?: boolean;
}

type InputFieldProps = BaseFieldProps &
  InputHTMLAttributes<HTMLInputElement> & {
    as?: 'input';
    enablePasswordToggle?: boolean;
  };

type TextareaFieldProps = BaseFieldProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    as: 'textarea';
  };

type SelectFieldProps = BaseFieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    as: 'select';
    options: Array<{ label: string; value: string }>;
  };

export type FormFieldProps = InputFieldProps | TextareaFieldProps | SelectFieldProps;

export default function FormField(props: FormFieldProps) {
  const { label, id, error, helperText, required, compact = false, dense = false } = props;
  const [showPassword, setShowPassword] = useState(false);

  const paddingClass = dense ? 'px-3 py-1.5 text-[13px]' : compact ? 'px-3.5 py-2 text-sm' : 'px-3.5 py-2.5 text-sm';

  const baseControlClass = `w-full rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
      : 'border-slate-300 focus:border-[#2052FF] focus:ring-[#2052FF]/15'
  } ${paddingClass}`;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={`block font-semibold text-slate-900 ${
          dense ? 'text-xs mb-0.5' : compact ? 'text-[13px] mb-1' : 'text-sm mb-1.5'
        }`}
      >
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {props.as === 'textarea' ? (
        <textarea
          id={id}
          rows={props.rows ?? 4}
          className={`${baseControlClass} resize-y min-h-[96px] ${props.className ?? ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
          {...(Object.fromEntries(
            Object.entries(props).filter(
              ([k]) => !['label', 'id', 'error', 'helperText', 'required', 'compact', 'dense', 'as'].includes(k),
            ),
          ) as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : props.as === 'select' ? (
        <select
          id={id}
          className={`${baseControlClass} ${props.className ?? ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
          {...(Object.fromEntries(
            Object.entries(props).filter(
              ([k]) =>
                !['label', 'id', 'error', 'helperText', 'required', 'compact', 'dense', 'as', 'options'].includes(k),
            ),
          ) as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="relative">
          <input
            id={id}
            type={
              props.enablePasswordToggle
                ? showPassword
                  ? 'text'
                  : 'password'
                : props.type || 'text'
            }
            className={`${baseControlClass} ${props.enablePasswordToggle ? 'pr-10' : ''} ${
              props.className ?? ''
            }`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
            {...(Object.fromEntries(
              Object.entries(props).filter(
                ([k]) =>
                  ![
                    'label',
                    'id',
                    'error',
                    'helperText',
                    'required',
                    'compact',
                    'dense',
                    'as',
                    'enablePasswordToggle',
                    'type',
                  ].includes(k),
              ),
            ) as InputHTMLAttributes<HTMLInputElement>)}
          />
          {props.enablePasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#2052FF]"
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          )}
        </div>
      )}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className={
            dense
              ? 'mt-0.5 text-[11px] leading-[13px] font-medium text-red-600'
              : 'mt-1 text-xs font-medium text-red-600'
          }
        >
          {error}
        </p>
      ) : helperText ? (
        <p
          id={`${id}-help`}
          className={
            dense
              ? 'mt-0.5 text-[10.5px] leading-[13px] text-slate-500'
              : 'mt-1 text-[11px] leading-snug text-slate-500'
          }
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
