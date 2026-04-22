import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { Business } from '../Business.model';
import { CityService } from '../../Cities/city.service';
import { BusinessCategorysService } from '../../BusinessCategory/BusinessCategorys.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { pakistaniPhoneValidator } from '../../../core/shared/validators/pakistani-phone.validator';
import { emailRegexValidator } from '../../../core/shared/validators/email-regex.validator';
import { environment } from '../../../../environments/environment';
import { BusinesssService } from '../Businesss.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-Business-form',
  imports: [GenericFormComponent],
  templateUrl: './Business-form.component.html',
  styleUrl: './Business-form.component.css',
})
export class BusinessFormComponent
  implements GenericFormConfig<Business>, OnChanges
{
  constructor(
    private businessCategoryService: BusinessCategorysService,
    private cityService: CityService,
    private businessService: BusinesssService,
    private toastr: ToastrService,
  ) {
    this.loadDropdowns();
  }

  @Output() onSave = new EventEmitter<Business>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Business;
  showMap = false;
  categories: Base[] = [];
  cities: Base[] = [];
  merchants: Base[] = [];

  // All fields for create mode
  private allFields: FormField<Business>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Business Name', type: 'text', required: true },
    {
      key: 'businessCategoryId',
      label: 'Category',
      type: 'select',
      required: true,
      options: [],
    },
    {
      key: 'cityId',
      label: 'City',
      type: 'select',
      required: true,
      options: [],
    },
    { key: 'address', label: 'Address', type: 'text', required: true },
    { key: 'pocName', label: 'POC Name', type: 'text' },
    {
      key: 'pocPhone',
      label: 'POC Phone',
      customValidators: [pakistaniPhoneValidator()],
      type: 'text',
      helpText:
        'Format: 03XXXXXXXXX or +923XXXXXXXXX (must start with 03 or +923)',
    },
    {
      key: 'email',
      label: 'Email',
      type: 'text',
      customValidators: [emailRegexValidator()],
      helpText: 'Enter a valid email address',
    },
    {
      key: 'merchantID',
      label: 'Merchant',
      type: 'select',
      options: [],
    },
    { key: 'integrationCode', label: 'Integration Code', type: 'text' },
    { key: 'latitude', label: 'Latitude', type: 'number' },
    { key: 'longitude', label: 'Longitude', type: 'number' },
    { key: 'logoUrl', label: 'Logo', type: 'fileupload', options: [] },
    { key: 'files', label: 'Branch Images', type: 'fileupload', options: [] },
  ];

  private readonly editModeAllowedFields: (keyof Business)[] = [
    'id',
    'name',
    'businessCategoryId',
    'cityId',
    'integrationCode',
    'logoUrl',
  ];

  _fields: FormField<Business>[] = [];

  get fields(): FormField<Business>[] {
    if (this._fields.length === 0) this.updateFields();
    return this._fields;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.updateFields();

      if (this.entity) {
        const logoIdx = this._fields.findIndex((f) => f.key === 'logoUrl');
        if (logoIdx !== -1) {
          this._fields[logoIdx].options = [];
          if (this.entity.logoUrl && typeof this.entity.logoUrl === 'string') {
            const fullUrl = `${environment.apiUrl.replace('/api', '')}/${this.entity.logoUrl}`;
            this._fields[logoIdx].options = [{ id: 0, name: fullUrl } as Base];
          } else if (Array.isArray(this.entity.logoUrl)) {
            this._fields[logoIdx].options = this.entity.logoUrl as any;
          }
        }
      }
    }
  }

  private loadDropdowns() {
    this.businessCategoryService.getAll('BusinessCategory').subscribe({
      next: (res: ApiResponse<Base[]>) => {
        this.categories = res.data;
        this.setFieldOptions('businessCategoryId', this.categories);
      },
      error: () => {},
    });

    this.cityService.getAll('City').subscribe({
      next: (res: ApiResponse<Base[]>) => {
        this.cities = res.data;
        this.setFieldOptions('cityId', this.cities);
      },
      error: () => {},
    });
    this.businessService.getMerchants().subscribe({
      next: (res) => {
        this.merchants = res.data;
        const merchantFieldIndex = this.allFields.findIndex(
          (field) => field.key === 'merchantID',
        );
        if (merchantFieldIndex !== -1) {
          this.allFields[merchantFieldIndex].options = this.merchants;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  private setFieldOptions(key: keyof Business, options: Base[]) {
    const field = this.allFields.find((f) => f.key === key);
    if (field) field.options = options;

    const activeField = this._fields.find((f) => f.key === key);
    if (activeField) activeField.options = options;
  }

  private updateFields(): void {
    const isEditMode =
      this.entity?.id !== undefined &&
      this.entity?.id !== null &&
      this.entity.id > 0;

    if (isEditMode) {
      this._fields = this.allFields.filter((field) =>
        this.editModeAllowedFields.includes(field.key),
      );
      this.showMap = false;
    } else {
      this._fields = [...this.allFields];
      this.showMap = true;
    }
  }

  handleSave(model: Business) {
    this.onSave.emit(model);
  }

  handleCancel() {
    this.onCancel.emit();
  }
}
