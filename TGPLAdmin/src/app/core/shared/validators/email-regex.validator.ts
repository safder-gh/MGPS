import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom email validator using regex pattern
 * Validates email format: user@domain.com
 * Pattern: Allows letters, numbers, dots, hyphens, underscores before @
 *          Requires @ symbol
 *          Allows letters, numbers, dots, hyphens after @
 *          Requires at least one dot in domain
 *          Domain must end with 2-4 letter TLD
 */
export function emailRegexValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Don't validate empty values (use required validator for that)
    }

    const value = control.value.toString().trim();
    
    // Comprehensive email regex pattern
    // Pattern breakdown:
    // ^[a-zA-Z0-9._-]+  - One or more alphanumeric, dots, underscores, hyphens (local part)
    // @                  - Required @ symbol
    // [a-zA-Z0-9.-]+     - One or more alphanumeric, dots, hyphens (domain name)
    // \.                 - Required dot before TLD
    // [a-zA-Z]{2,4}$     - 2-4 letter TLD (com, org, net, etc.)
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    
    if (emailPattern.test(value)) {
      return null; // Valid email
    }
    
    return { 
      emailRegex: { 
        value: control.value, 
        message: 'Please enter a valid email address (e.g., user@example.com)' 
      } 
    };
  };
}
