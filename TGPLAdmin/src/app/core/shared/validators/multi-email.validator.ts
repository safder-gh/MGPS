import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Standard email pattern (something@domain.tld) */
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && EMAIL_PATTERN.test(trimmed);
}

/**
 * Validates comma-separated email addresses.
 * Splits by comma, trims each part, ignores empty parts. Each part must be a valid email.
 * Returns null when value is empty/whitespace (so optional fields like CC/BCC can be empty).
 */
export function multiEmailValidator(): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    if (value == null || typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (trimmed === '') return null;

    const parts = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const allValid = parts.every(isValidEmail);
    return allValid ? null : { multiEmail: true };
  };
}
