import { DocType } from '../../features/Car/Car.model';
import { Base } from './base.model';
import { ValidatorFn } from '@angular/forms';

// src/app/core/shared/models/form-field.model.ts
export interface FormField<T, O = Base> {
  key: keyof T;
  label: string;
  type:
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'select'
    | 'checkbox'
    | 'date'
    | 'fileupload'
    | 'hidden'
    | 'longtext'
    | 'richtextbox'
    | 'documents';
  required?: boolean;
  allowedZero?: boolean;
  options?: O[];
  documents?: DocType[];
  selectInfo?: SelectInfo<T>;
  readOnly?: boolean;
  defaultValue?: string;
  heading?: boolean;
  urlProps?: {};
  customValidators?: ValidatorFn[];
  helpText?: string;
}
export interface SelectInfo<T, O = Base> {
  displayField?: keyof O | (keyof O)[]; // 👈 e.g. 'Name'
  valueField?: keyof O; // 👈 e.g. 'Id'
  selectedOption?: number;
}
