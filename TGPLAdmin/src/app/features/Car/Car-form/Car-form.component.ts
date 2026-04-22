import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { AuthService } from '../../../core/services/auth.service';
import { Car } from '../Car.model';
import { CarStatus } from '../car-status.enum';
import { CityService } from '../../Cities/city.service';
import { VehicleModelsService } from '../../VehicleModel/VehicleModels.service';
import { EnumToBaseListPipe } from '../../../core/shared/enum-to-base-list.pipe';
import { BranchService } from '../../branches/branch.service';
import { HttpErrorResponse } from '@angular/common/http';
import { EngineType } from '../car-enginetype.enum';
import { Location } from '@angular/common';
import { CarsService } from '../Cars.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
@Component({
  selector: 'app-Car-form',
  imports: [GenericFormComponent],
  templateUrl: './Car-form.component.html',
  styleUrl: './Car-form.component.css',
})
export class CarFormComponent
  implements GenericFormConfig<Car>, OnChanges, OnInit
{
  constructor(
    private cityService: CityService,
    private toastr: ToastrService,
    private authService: AuthService,
    private vehicleModelService: VehicleModelsService,
    private branchService: BranchService,
    private location: Location,
    private apiService: CarsService,
  ) {}
  ngOnInit(): void {
    const state = history.state;

    if (state) {
      this.entity = state.entity;
      this.status = state.status;
      this.engineType = state.engineType;
      this.initializeFields();
    }
    if (this.entity) {
      this.updateFieldData();
    }
    this.loadCities();
    this.loadVehicleModels();
    this.loadBranches();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['status']) {
      this.initializeFields();
    }
    if (changes['entity']) {
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'images')
      ].options = this.entity?.images;
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'documents')
      ].documents = this.entity?.documents;
    }
  }
  updateFieldData() {
    const imgIndex = this.fields.findIndex((x) => x.key === 'images');

    if (imgIndex !== -1) {
      this.fields[imgIndex].options = this.entity?.images;
    }

    const docIndex = this.fields.findIndex((x) => x.key === 'documents');

    if (docIndex !== -1) {
      this.fields[docIndex].documents = this.entity?.documents;
    }
    if (this.entity?.id) {
      this.caption = 'Edit';
    } else {
      this.caption = 'Add';
    }
  }
  initializeFields() {
    this.fields =
      this.engineType == EngineType.Car
        ? this.status == CarStatus.Used
          ? [
              { key: 'id', label: '', type: 'hidden' },
              { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
              { key: 'engineType', label: 'EngineType', type: 'hidden' },
              { key: 'make', label: 'Make', type: 'hidden' },
              // {
              //   key: 'vehicleModelId',
              //   label: 'Vehicle Model',
              //   type: 'select',
              //   options: this.vehicleModels,
              //   selectInfo: {
              //     displayField: ['name', 'year'],
              //     valueField: 'id',
              //   },
              //   required: true,
              // },
              {
                key: 'description',
                label: 'Description',
                type: 'text',
                required: true,
              },
              {
                key: 'price',
                label: 'Price',
                type: 'number',
                required: true,
              },
              {
                key: 'year',
                label: 'Year',
                type: 'number',
                required: true,
              },
              {
                key: 'mileage',
                label: 'Mileage',
                type: 'number',
                required: true,
              },
              {
                key: 'registerationDate',
                label: 'Registeration Date',
                type: 'date',
                required: true,
              },
              {
                key: 'registerationNumber',
                label: 'Registeration Number',
                type: 'text',
                required: true,
              },
              {
                key: 'registerationCityId',
                label: 'Registeration City',
                type: 'select',
                options: this.cities,
                required: true,
              },
              {
                key: 'contactNumber',
                label: 'Contact Number',
                type: 'text',
              },
              {
                key: 'branchId',
                label: 'Branch',
                type: 'select',
                options: this.branches,
                required: true,
              },
              {
                key: 'isAvailable',
                label: 'Available',
                type: 'checkbox',
                // options: this.pipe.transform(CarAvailability),
              },
              {
                key: 'remarks',
                label: 'Remarks',
                type: 'text',
              },
              {
                key: 'images',
                label: 'Images',
                type: 'fileupload',
                options: [],
              },
              {
                key: 'documents',
                label: 'Documents',
                type: 'documents',
                options: [],
              },
            ]
          : [
              { key: 'id', label: '', type: 'hidden' },
              { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
              { key: 'engineType', label: 'EngineType', type: 'hidden' },
              { key: 'registrationNumber', label: '', type: 'hidden' },
              { key: 'make', label: 'Make', type: 'hidden' },
              {
                key: 'taxForFiler',
                label: 'Tax For Filer',
                type: 'number',
                required: true,
              },
              {
                key: 'taxForNoneFiler',
                label: 'Tax For None Filer',
                type: 'number',
                required: true,
              },
              {
                key: 'description',
                label: 'Description',
                type: 'text',
                required: true,
              },
              {
                key: 'price',
                label: 'Price',
                type: 'number',
                required: true,
              },
              {
                key: 'remarks',
                label: 'Remarks',
                type: 'text',
              },
              {
                key: 'images',
                label: 'Images',
                type: 'fileupload',
                options: [],
              },
              {
                key: 'documents',
                label: 'Documents',
                type: 'documents',
                options: [],
              },
            ]
        : [
            { key: 'id', label: '', type: 'hidden' },
            { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
            { key: 'engineType', label: 'EngineType', type: 'hidden' },
            { key: 'make', label: 'Make', type: 'hidden' },
            {
              key: 'description',
              label: 'Description',
              type: 'text',
              required: true,
            },
            { key: 'price', label: 'Price', type: 'number', required: true },
            {
              key: 'isAvailable',
              label: 'Available',
              type: 'checkbox',
              // options: this.pipe.transform(CarAvailability),
            },
            {
              key: 'remarks',
              label: 'Remarks',
              type: 'text',
            },
            {
              key: 'images',
              label: 'Images',
              type: 'fileupload',
              options: [],
            },
            {
              key: 'documents',
              label: 'Documents',
              type: 'documents',
              options: [],
            },
          ];
  }
  pipe = new EnumToBaseListPipe();
  caption: string = '';
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Car>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Car; // for edit mode
  cities: Base[] = [];
  branches: Base[] = [];
  vehicleModels: Base[] = [];
  @Input() status: CarStatus = CarStatus.Used;
  @Input() engineType: EngineType = EngineType.Car;

  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<Car>[] = [];
  handleSave(model: Car) {
    this.saveData(model);
  }
  handleCancel() {
    this.location.back();
  }
  loadCities() {
    if (!(this.engineType == EngineType.Car && this.status == CarStatus.Used))
      return;
    this.cityService.getAll('city').subscribe({
      next: (res) => {
        this.cities = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'registerationCityId')
        ].options = this.cities;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: Car) {
    if (data.remimages) {
      data.remimages = data.remimages.filter((img) => img != null);
    }

    if (data.deletedDocumentIds) {
      data.deletedDocumentIds = data.deletedDocumentIds.filter(
        (d) => d != null,
      );
    }

    if (!data.id) {
      this.apiService
        .post<ApiResponse<Car>>('cars', this.toFormData(data))
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.toastr.success(res.message);
              this.location.back();
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    } else {
      this.apiService
        .update<ApiResponse<Car>>('cars', data.id!, this.toFormData(data))
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.toastr.success(res.message);
              this.location.back();
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    }
  }
  toFormData(obj: any): FormData {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          // Handle document objects {docTypeId,file}
          if (item && typeof item === 'object' && item.file instanceof File) {
            formData.append(`${key}[${index}].docTypeId`, item.docTypeId);
            formData.append(`${key}[${index}].file`, item.file);
          }
          // Handle simple File arrays
          else if (item instanceof File) {
            formData.append(key, item, item.name);
          } else {
            formData.append(`${key}[${index}]`, item);
          }
        });
      } else if (value instanceof File) {
        formData.append(key, value, value.name);
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });

    // for (const [k, v] of (formData as any).entries()) {
    //   console.log(k, v);
    // }

    return formData;
  }
  loadBranches() {
    if (!(this.engineType == EngineType.Car && this.status == CarStatus.Used))
      return;
    this.branchService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.branches = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'branchId')
        ].options = this.branches;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadVehicleModels() {
    if (!(this.engineType == EngineType.Car && this.status == CarStatus.Used))
      return;
    this.vehicleModelService.getAll('vehiclemodel').subscribe({
      next: (res) => {
        this.vehicleModels = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'vehicleModelId')
        ].options = this.vehicleModels;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
