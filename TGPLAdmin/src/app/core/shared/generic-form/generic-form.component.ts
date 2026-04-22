import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, SelectInfo } from '../form-field.model';
import { CommonModule, NgIf } from '@angular/common';
import { Base } from '../base.model';
import { GenericFileuploadComponent } from '../generic-fileupload/generic-fileupload.component';
import { ToastrService } from 'ngx-toastr';
import {
  NgxEditorComponent,
  NgxEditorMenuComponent,
  Editor,
  Toolbar,
} from 'ngx-editor';
import { DynamicDocumentUploadComponent } from '../dynamic-document-upload/dynamic-document-upload.component';
import { LocationPickerComponent } from '../location-picker/location-picker.component';
@Component({
  selector: 'app-generic-form',
  templateUrl: './generic-form.component.html',
  styleUrls: ['./generic-form.component.css'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgIf,
    GenericFileuploadComponent,
    NgxEditorComponent,
    NgxEditorMenuComponent,
    DynamicDocumentUploadComponent,
    LocationPickerComponent,
  ],
})
export class GenericFormComponent<T extends Base>
  implements OnInit, OnChanges, OnDestroy
{
  submitted = false;
  @ViewChild('locationPicker')
  locationPicker!: LocationPickerComponent;
  @Input() fields: FormField<T>[] = [];
  @Input() model?: Partial<T>; // for edit mode
  @Input() showCancell: boolean = true; // for edit mode
  @Input() showMap: boolean = false; // for edit mode
  @Output() submitForm = new EventEmitter<T>();
  @Output() cancel = new EventEmitter<void>();
  @Input() okButton?: string = undefined;
  @Input() caption: string = '';
  emptySelectionText: string = '-- Select --';
  emptySelectionValue: string = '';
  @Input() locationfieldMap: {
    lat: string;
    lng: string;
    address: string;
  } = {
    lat: 'latitude',
    lng: 'longitude',
    address: 'address',
  };
  form!: FormGroup;
  editors: Record<string, Editor> = {};
  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['link', 'image'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];
  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
  ) {}
  ngOnDestroy(): void {
    Object.values(this.editors).forEach((editor) => editor.destroy());
  }
  private whenChanges() {
    if (this.form) {
      this.form.reset(this.model);
      this.form.reset(); // clear existing
      Object.keys(this.form.controls).forEach((key) => {
        const field = this.fields.find((f) => f.key === key);
        const value = this.model![key];
        if (field?.type === 'date') {
          if ((value as any) instanceof Date) {
            let date = new Date(value!.toISOString().split('T')[0]);
            date = new Date(date.setDate(date.getDate() + 1));
            this.form.get(key)?.setValue(date.toISOString().split('T')[0]);
          } else {
            this.form.get(key)?.setValue(this.formatDate(value));
          }
        } else {
          this.form.get(key)?.setValue(value ?? '');
        }
        // if (field?.type === 'richtextbox') {
        //   this.form.get(key)?.setValue('<p>Hello World</p>');
        // }
        if (
          field?.type === 'select' &&
          field?.required &&
          field.options?.length == 1
        ) {
          this.form.get(key)?.setValue(field.options![0].id!);
        }
      });
      if (!this.caption) {
        this.caption =
          this.okButton == undefined
            ? this.model?.id
              ? 'Edit'
              : 'Save'
            : this.okButton;
      }
    }
  }
  // ngOnChanges(changes: SimpleChanges): void {
  //   this.whenChanges();
  // }

  ngOnChanges(changes: SimpleChanges): void {
    // Jab fields change hoti hain (create/edit switch), form controls rebuild karo
    if (changes['fields'] && !changes['fields'].firstChange) {
      this.buildForm();
    }

    this.whenChanges();
  }

  // private formatDate(value: any): string | null {
  //   if (!value) return null;
  //   const date = new Date(value);
  //   return isNaN(date.getTime()) ? null : date.toISOString().split('T')[0];
  // }
  private formatDate(value: any): string | null {
    if (!value) return null;

    const date = new Date(value);
    if (isNaN(date.getTime())) return null;

    // Build local YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // ngOnInit() {
  //   const group: any = {};
  //   this.fields.forEach((field) => {
  //     const validators = [];
  //     if (field.required) validators.push(Validators.required);
  //     if (field.type === 'email') validators.push(Validators.email);

  //     group[field.key] = [
  //       this.model ? this.model[field.key] : '',
  //       validators, // 👈 now supports multiple validators
  //     ];
  //     if (field.type === 'richtextbox') {
  //       this.editors[field.key.toString()] = new Editor();
  //     }
  //   });

  //   this.form = this.fb.group(group);
  //   this.whenChanges();
  //   //this.editor = new Editor();
  // }

  ngOnInit() {
    this.buildForm();
    this.whenChanges();
  }
  private buildForm(): void {
    const group: any = {};

    this.fields.forEach((field) => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.type === 'email') validators.push(Validators.email);
      if (field.customValidators?.length) {
        validators.push(...field.customValidators);
      }

      group[field.key] = [this.model ? this.model[field.key] : '', validators];

      if (field.type === 'richtextbox' && !this.editors[field.key.toString()]) {
        this.editors[field.key.toString()] = new Editor();
      }
    });

    this.form = this.fb.group(group);
  }
  onCancel() {
    if (confirm('Are you sure? Do you want to cancel this operation?.'))
      this.cancel.emit();
  }
  onSubmit() {
    this.submitted = true;
    if (this.form.valid) {
      const errors: string[] = [];
      const entity: T = this.form.value as T;

      this.fields.forEach((field) => {
        if (
          field.required &&
          field.type == 'number' &&
          field.allowedZero !== true
        ) {
          if (entity[field.key] <= 0) {
            errors.push(`${field.key.toString()} can\'t be 0 or less then 0.`);
          }
        } else if (
          field.required &&
          field.type == 'number' &&
          field.allowedZero === true
        ) {
          if (entity[field.key] < 0) {
            errors.push(`${field.key.toString()} can\'t be less then 0.`);
          }
        }
        if (field.type == 'select' && entity[field.key] === '') {
          delete entity[field.key];
        }
      });
      if (errors.length > 0) {
        errors.forEach((err) => {
          this.toastr.error(err);
        });
      } else {
        this.submitForm.emit(entity);
      }
    } else {
      this.form.markAllAsTouched();
    }
  }
  getOptionValue(opt: any, field: any) {
    const valueField = field.valueField ?? 'id';
    return opt[valueField];
  }

  // getOptionLabel(opt: any, field: any) {
  //   const res = Array.isArray(field.displayField);
  //   const displayField = field.displayField ?? 'name';
  //   return opt[displayField];
  // }
  getOptionLabel<O extends Record<string, any>>(
    opt: O,
    field: SelectInfo<T>,
  ): string {
    const displayField = field
      ? (field.displayField ?? ('name' as keyof T))
      : ('name' as keyof T);
    if (Array.isArray(displayField)) {
      // Multiple display fields → combine them
      return displayField
        .map((key) => String(opt[key] ?? ''))
        .filter((v) => v.trim() !== '')
        .join(' ');
    }

    // Single field
    return String(opt[displayField.toString()] ?? '');
  }
  onDocumentFileSelected(key: string, event: any) {
    const formArray = this.ensureFormArray(key);

    formArray.push(
      this.fb.group({
        docTypeId: event.docTypeId,
        file: event.file,
      }),
    );
  }
  onDocumentDeleted(key: string, doc: any) {
    const array = this.ensureFormArray(key);

    if (doc.id && doc.id > 0) {
      array.push(
        this.fb.group({
          id: doc.id,
          deleted: true,
        }),
      );
    }
  }
  getErrorMessage(field: any): string | null {
    const control = this.form.get(field.key.toString());
    if (!control || !control.errors) return null;

    if (control.errors['required']) {
      return `${field.label} is required`;
    }
    if (control.errors['email']) {
      return `Please enter a valid ${field.label}`;
    }
    if (control.errors['minlength']) {
      return `${field.label} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }
    if (control.errors['maxlength']) {
      return `${field.label} cannot exceed ${control.errors['maxlength'].requiredLength} characters`;
    }
    if (control.errors['pattern']) {
      return `${field.label} format is invalid`;
    }

    return null;
  }

  newImages: File[] = [];

  onFilesChange(files: File[]) {
    this.newImages = files;
  }

  ensureFormArray(key: string): FormArray {
    if (!this.form.contains(key)) {
      this.form.addControl(key, this.fb.array([]));
    }
    return this.form.get(key) as FormArray;
  }

  onImageRemoved(key: string, id: number): void {
    const array = this.ensureFormArray(key);
    array.push(this.fb.control(id));
  }
  isReadOnly(): string {
    return 'readonly';
  }
  onDocumentRemoved(key: string, id: number) {
    const array = this.ensureFormArray(key);

    array.push(this.fb.control(id));
  }
  getLocation(location: { lat: number; lng: number; address: string }) {
    if (this.showMap) {
      if (this.form.get(this.locationfieldMap.lat)) {
        this.form.get(this.locationfieldMap.lat)?.setValue(location.lat);
      }
      if (this.form.get(this.locationfieldMap.lng)) {
        this.form.get(this.locationfieldMap.lng)?.setValue(location.lng);
      }
      if (this.form.get(this.locationfieldMap.address)) {
        this.form
          .get(this.locationfieldMap.address)
          ?.setValue(location.address);
      }
    }
  }
  private setLocationFromModel(): void {
    if (this.showMap && this.locationPicker && this.model) {
      const lat = this.model[this.locationfieldMap.lat];
      const lng = this.model[this.locationfieldMap.lng];
      const address = this.model[this.locationfieldMap.address];
      if (lat != null && lng != null) {
        this.locationPicker.setLocation(Number(lat), Number(lng), address);
      }
    }
  }
}
