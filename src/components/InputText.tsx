import type { ReactNode } from 'react';
import { ICONOGRAPHY } from '../foundations/canonical/Icons';

export function hasInputText(text: ReactNode) {
  return text != null && text !== false && text !== '';
}

export function InputLabel({ id, label, required, hidden }: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hidden?: boolean;
}) {
  if (label == null) return null;
  return <label htmlFor={id} className={hidden ? 'rds-input__label rds-input__label--hidden' : 'rds-input__label'}>
    {label}{required ? <span className="rds-input__required" aria-hidden="true">*</span> : null}
  </label>;
}

export function InputSupportingText({ id, helperText, error }: {
  id: string;
  helperText?: ReactNode;
  error?: ReactNode;
}) {
  if (hasInputText(error)) {
    return <p className="rds-input__error" id={`${id}-error`} role="alert">
      <svg className="rds-input__error-mark" viewBox={`0 0 ${ICONOGRAPHY.grid.size} ${ICONOGRAPHY.grid.size}`} aria-hidden="true" focusable="false">
        <path d="M12 5v8M12 19h.01" />
      </svg>{error}
    </p>;
  }
  return hasInputText(helperText) ? <p className="rds-input__helper" id={`${id}-hint`}>{helperText}</p> : null;
}
