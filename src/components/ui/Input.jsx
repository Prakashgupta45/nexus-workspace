import { useId } from 'react';

export function Input({
  label,
  hint,
  error,
  required = false,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  inputClassName = '',
  ...props
}) {
  const id = useId();
  const inputId = props.id || id;

  return (
    <div className={`field ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
          {required ? <span className="field-required">*</span> : null}
        </label>
      ) : null}
      <div className="input-wrap">
        {Icon ? (
          <span className="input-icon-left" aria-hidden="true">
            <Icon size={15} />
          </span>
        ) : null}
        <input
          id={inputId}
          className={`input ${Icon ? 'has-left' : ''} ${IconRight ? 'has-right' : ''} ${
            error ? 'error' : ''
          } ${inputClassName}`.trim()}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {IconRight ? (
          <span className="input-icon-right" aria-hidden="true">
            <IconRight size={15} />
          </span>
        ) : null}
      </div>
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function Select({ label, hint, error, required = false, children, className = '', ...props }) {
  const id = useId();
  const selectId = props.id || id;
  return (
    <div className={`field ${className}`.trim()}>
      {label ? (
        <label htmlFor={selectId} className="field-label">
          {label}
          {required ? <span className="field-required">*</span> : null}
        </label>
      ) : null}
      <select
        id={selectId}
        className={`select ${error ? 'error' : ''}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function Textarea({ label, hint, error, required = false, className = '', ...props }) {
  const id = useId();
  const areaId = props.id || id;
  return (
    <div className={`field ${className}`.trim()}>
      {label ? (
        <label htmlFor={areaId} className="field-label">
          {label}
          {required ? <span className="field-required">*</span> : null}
        </label>
      ) : null}
      <textarea
        id={areaId}
        className={`textarea ${error ? 'error' : ''}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}
