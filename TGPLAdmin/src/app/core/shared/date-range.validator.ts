import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateRangeValidator(
  startKey: string,
  endKey: string
): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const start = formGroup.get(startKey)?.value;
    const end = formGroup.get(endKey)?.value;

    if (!start || !end) {
      return null; // Don't validate if one is missing
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    return endDate >= startDate ? null : { dateRangeInvalid: true };
  };
}
