import type { ReactNode } from 'react';

export function hasInputText(text: ReactNode) {
  return text != null && text !== false && text !== '';
}

export function InputLabel({ id, label, required, hidden, activateOnClick = true, group = false }: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hidden?: boolean;
  activateOnClick?: boolean;
  group?: boolean;
}) {
  if (label == null) return null;
  if (group) return <span id={`${id}-label`} className={hidden ? 'rds-input__label rds-input__label--hidden' : 'rds-input__label'}>
    {label}{required ? <span className="rds-input__required" aria-hidden="true">*</span> : null}
  </span>;
  return <label id={`${id}-label`} htmlFor={id} className={hidden ? 'rds-input__label rds-input__label--hidden' : 'rds-input__label'}
    onMouseDown={activateOnClick ? undefined : event => event.preventDefault()}
    onClick={activateOnClick ? undefined : event => event.preventDefault()}>
    {label}{required ? <span className="rds-input__required" aria-hidden="true">*</span> : null}
  </label>;
}

export function InputSupportingText({ id, helperText, error }: {
  id: string;
  helperText?: ReactNode;
  error?: ReactNode;
}) {
  if (hasInputText(error)) {
    return <p className="rds-input__error" id={`${id}-error`} role="alert">{error}</p>;
  }
  return hasInputText(helperText) ? <p className="rds-input__helper" id={`${id}-hint`}>{helperText}</p> : null;
}
