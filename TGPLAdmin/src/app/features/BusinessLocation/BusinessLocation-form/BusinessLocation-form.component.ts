import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { RouteService } from '../../routes/route.service';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { UserService } from '../../users/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { BusinessLocation } from '../BusinessLocation.model';
import { HttpErrorResponse } from '@angular/common/http';
// Step 1: Import CityService to load cities in dropdown
import { CityService } from '../../Cities/city.service';
// Step 2: Import BusinesssService to load businesses in dropdown
import { BusinesssService } from '../../Business/Businesss.service';
import { pakistaniPhoneValidator } from '../../../core/shared/validators/pakistani-phone.validator';
import { emailRegexValidator } from '../../../core/shared/validators/email-regex.validator';
@Component({
  selector: 'app-BusinessLocation-form',
  imports: [GenericFormComponent],
  templateUrl: './BusinessLocation-form.component.html',
  styleUrl: './BusinessLocation-form.component.css',
})
export class BusinessLocationFormComponent
  implements GenericFormConfig<BusinessLocation>, OnChanges
{
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService,
    private cityService: CityService,
    private businessService: BusinesssService,
  ) {
    this._fields = [...this.allFields];
    this.loadCities();
    this.loadBusinesses();
    this.loadMerchants();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.updateFields();
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<BusinessLocation>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: BusinessLocation; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  cities: Base[] = [];
  businesses: Base[] = [];
  merchants: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];

  // All fields for Create mode
  private allFields: FormField<BusinessLocation>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'businessId',
      label: 'Business',
      type: 'select',
      options: [],
      required: true,
    },
    { key: 'address', label: 'Address', type: 'text', required: true },
    {
      key: 'cityId',
      label: 'City',
      type: 'select',
      options: [],
      required: true,
    },
    {
      key: 'merchantID',
      label: 'Merchant',
      type: 'select',
      options: [],
    },
    { key: 'latitude', label: 'Latitude', type: 'number' },
    { key: 'longitude', label: 'Longitude', type: 'number' },
    { key: 'integrationCode', label: 'Integration Code', type: 'text' },
    { key: 'pocName', label: 'PocName', type: 'text' },
    {
      key: 'pocPhone',
      label: 'PocPhone',
      type: 'text',
      customValidators: [pakistaniPhoneValidator()],
      helpText:
        'Format: 03XXXXXXXXX or +923XXXXXXXXX (must start with 03 or +923)',
    },
    {
      key: 'email',
      label: 'Email',
      type: 'email',
      customValidators: [emailRegexValidator()],
      helpText: 'Enter a valid email address',
    },
    { key: 'images', label: 'Images', type: 'fileupload', options: [] },
  ];

  // Fields allowed in Edit mode (UpdateBusinessLocationRequest fields)
  private readonly editModeAllowedFields: (keyof BusinessLocation)[] = [
    'id',
    'address',
    'pocName',
    'pocPhone',
    'email',
    // 'businessId',
    'cityId',
    'merchantID',
    'latitude',
    'longitude',
    'integrationCode',
    'images',
  ];

  // Fields property that gets updated when entity changes
  _fields: FormField<BusinessLocation>[] = [];

  // Computed fields based on edit/create mode
  get fields(): FormField<BusinessLocation>[] {
    if (this._fields.length === 0) {
      this.updateFields();
    }
    return this._fields;
  }

  private updateFields(): void {
    const isEditMode =
      this.entity?.id !== undefined &&
      this.entity?.id !== null &&
      this.entity.id > 0;

    if (isEditMode) {
      // Edit mode: show UpdateBusinessLocationRequest fields with required validations
      this._fields = this.allFields
        .filter((field) => this.editModeAllowedFields.includes(field.key))
        .map((field) => {
          // In edit mode, latitude and longitude are required
          if (field.key === 'latitude' || field.key === 'longitude') {
            return { ...field, required: true };
          }
          return field;
        });
    } else {
      // Create mode: show all fields (latitude/longitude optional)
      this._fields = [...this.allFields];
    }
  }
  handleSave(model: BusinessLocation) {
    const isEditMode =
      model.id !== undefined && model.id !== null && model.id > 0;

    // Preserve id from entity if form didn't include it
    const modelId: any = model.id;
    const hasValidId =
      modelId !== undefined &&
      modelId !== null &&
      modelId !== '' &&
      !(typeof modelId === 'string' && modelId.trim() === '');
    if (!hasValidId && this.entity?.id) {
      model.id = this.entity.id;
    }

    // In edit mode, filter to only include UpdateBusinessLocationRequest fields
    if (isEditMode) {
      const filteredModel: any = {};

      if (model.id !== undefined && model.id !== null)
        filteredModel.id = model.id;
      if (model.address !== undefined && model.address !== null)
        filteredModel.address = model.address;
      if (model.pocName !== undefined && model.pocName !== null)
        filteredModel.pocName = model.pocName;
      if (model.pocPhone !== undefined && model.pocPhone !== null)
        filteredModel.pocPhone = model.pocPhone;
      if (model.email !== undefined && model.email !== null)
        filteredModel.email = model.email;
      if (model.businessId !== undefined && model.businessId !== null)
        filteredModel.businessId = model.businessId;
      if (model.cityId !== undefined && model.cityId !== null)
        filteredModel.cityId = model.cityId;
      if (model.latitude !== undefined && model.latitude !== null)
        filteredModel.latitude = model.latitude;
      if (model.longitude !== undefined && model.longitude !== null)
        filteredModel.longitude = model.longitude;
      if (model.integrationCode !== undefined && model.integrationCode !== null)
        filteredModel.integrationCode = model.integrationCode;
      if (model.images !== undefined && model.images !== null)
        filteredModel.images = model.images;
      if (model.merchantID !== undefined && model.merchantID !== null)
        filteredModel.merchantID = model.merchantID;

      this.onSave.emit(filteredModel as BusinessLocation);
    } else {
      this.onSave.emit(model);
    }
  }
  handleCancel() {
    this.onCancel.emit();
  }

  loadCities() {
    this.cityService.getAll('city').subscribe({
      next: (res) => {
        this.cities = res.data;
        const cityFieldIndex = this.allFields.findIndex(
          (field) => field.key === 'cityId',
        );
        if (cityFieldIndex !== -1) {
          this.allFields[cityFieldIndex].options = this.cities;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  loadBusinesses() {
    this.businessService.getAll('business').subscribe({
      next: (res) => {
        this.businesses = res.data;
        const businessFieldIndex = this.allFields.findIndex(
          (field) => field.key === 'businessId',
        );
        if (businessFieldIndex !== -1) {
          this.allFields[businessFieldIndex].options = this.businesses;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadMerchants() {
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
}
