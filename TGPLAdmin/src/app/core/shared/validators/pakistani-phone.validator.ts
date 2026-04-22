import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function pakistaniPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Don't validate empty values (use required validator for that)
    }

    const value = control.value.toString().trim();
    
    // Remove spaces and dashes
    const cleaned = value.replace(/[\s-]/g, '');
    
    // Pakistani phone number patterns:
    // - Must start with 03 followed by 9 digits (total 11 digits): 03XXXXXXXXX
    // - Must start with +923 followed by 9 digits (total 13 characters): +923XXXXXXXXX
    const pattern1 = /^03\d{9}$/; // 03 followed by 9 digits (total 11 digits)
    const pattern2 = /^\+923\d{9}$/; // +923 followed by 9 digits (total 13 characters)
    
    if (pattern1.test(cleaned) || pattern2.test(cleaned)) {
      return null; // Valid
    }
    
    return { 
      pakistaniPhone: { 
        value: control.value, 
        message: 'Invalid Number' 
      } 
    };
  };
}
