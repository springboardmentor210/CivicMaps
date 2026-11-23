export default function FormField({
  id,
  name = id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  inputMode,
  required = false,
  error,
  helpText,
  inputProps = {},
  children,
}) {
  const errorId = error ? `${id}-error` : undefined;
  const helpId = helpText ? `${id}-help` : undefined;

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={[errorId, helpId].filter(Boolean).join(" ") || undefined}
        {...inputProps}
      />
      {error && <p className="field-error" id={errorId}>{error}</p>}
      {helpText && <p className="password-hint" id={helpId}>{helpText}</p>}
      {children}
    </div>
  );
}
