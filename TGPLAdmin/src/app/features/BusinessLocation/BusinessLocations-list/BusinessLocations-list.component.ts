import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { BusinessLocationsService } from '../BusinessLocations.service';
import { ToastrService } from 'ngx-toastr';
import { BusinessLocationFormComponent } from '../BusinessLocation-form/BusinessLocation-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { BusinessLocation } from '../BusinessLocation.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Base } from '../../../core/shared/base.model';
import { FormField } from '../../../core/shared/form-field.model';
declare var $: any;
@Component({
  selector: 'app-BusinessLocations-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    BusinessLocationFormComponent,
  ],
  templateUrl: './BusinessLocations-list.component.html',
  styleUrl: './BusinessLocations-list.component.css',
})
export class BusinessLocationsListComponent implements GenericListConfig<BusinessLocation> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: BusinessLocationsService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }
  business: Base[] = [];
  filters: FormField<BusinessLocation>[] = [
    {
      key: 'statusId',
      label: 'Status',
      type: 'select',
      options: this.business,
      selectInfo: {
        displayField: 'name',
        valueField: 'id',
        selectedOption: 0,
      },
      required: true,
    },
  ];
  typeName: string = 'BusinessLocation';
  title: string = 'Business Locations';
  columns: ColumnDef<BusinessLocation>[] = [
    { field: 'businessName', caption: 'Business Name', enableSearch: true },
    { field: 'name', caption: 'Name', enableSearch: true },
    { field: 'address', caption: 'Address', enableSearch: true },
    { field: 'latitude', caption: 'Latitude', enableSearch: true },
    { field: 'longitude', caption: 'Longitude', enableSearch: true },
    {
      field: 'integrationCode',
      caption: 'Integration Code',
      enableSearch: true,
    },
    { field: 'pocName', caption: 'Name(POC)', enableSearch: true },
    { field: 'pocPhone', caption: 'Phone(POC)', enableSearch: true },
    { field: 'email', caption: 'Email', enableSearch: true },
  ];
  data: BusinessLocation[] = [];
  selectedData: BusinessLocation = {
    name: '',
    businessId: 0,
    address: '',
    cityId: 0,
    latitude: 0,
    longitude: 0,
    businessLocationName: '',
    integrationCode: undefined,
    pocName: null,
    pocPhone: null,
    email: null,
    images: [],
    routes: [],
    users: [],
    businessName: null,
    merchantID: '',
  } as const;
  private editId: number | undefined = undefined;

  onEdit(id: number) {
    const item = this.data.find(
      (u) =>
        u.id === id ||
        (u as any).locationId === id ||
        (u as any).LocationId === id,
    );
    if (item) {
      const actualId =
        item.id || (item as any).locationId || (item as any).LocationId || id;
      this.editId = actualId;

      this.selectedData = { ...item };
      this.selectedData.id = actualId;
      // ✅ CORRECT FIX
      this.selectedData.address = item.address ?? item.name;
      $('#editDataModal').modal('show');
    }
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<BusinessLocation>>(this.typeName, id)
      .subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            this.toastr.success(res.message);
            this.loadData();
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }
  onAddNew() {
    this.editId = undefined;
    this.selectedData = {
      name: '',
      businessId: 0,
      address: '',
      cityId: 0,
      latitude: 0,
      longitude: 0,
      businessLocationName: '',
      integrationCode: undefined,
      pocName: null,
      pocPhone: null,
      email: null,
      images: [],
      routes: [],
      users: [],
      businessName: null,
      merchantID: '',
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    //`${this.typeName}/get-all`
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => {
        this.data = res.data.map((item: any) => {
          const mappedItem = { ...item };
          if (
            !mappedItem.id &&
            (mappedItem.locationId || mappedItem.LocationId)
          ) {
            mappedItem.id = mappedItem.locationId || mappedItem.LocationId;
          }
          return mappedItem;
        });
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: any) {
    if (data.remimages) {
      data.remimages = data.remimages.filter((img: any) => img != null);
    }

    const isEdit =
      this.editId !== undefined &&
      this.editId !== null &&
      !isNaN(Number(this.editId)) &&
      Number(this.editId) > 0;
    const editIdValue = isEdit ? Number(this.editId) : undefined;

    if (isEdit && editIdValue) {
      data.id = editIdValue;
    } else {
      data.id = undefined;
    }

    const formData = this.toFormData(data);
    if (!isEdit) {
      this.apiService
        .post<ApiResponse<BusinessLocation>>(this.typeName, formData)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.editId = undefined;
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              this.loadData();
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    } else {
      const updateId = editIdValue!;
      this.apiService
        .update<
          ApiResponse<BusinessLocation>
        >(this.typeName, updateId, formData)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.editId = undefined;
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              this.loadData();
            }
          },
          error: (err: HttpErrorResponse) => {
            if (err.error && err.error.errors) {
              const validationMessages = Object.keys(err.error.errors)
                .map((key) => `${key}: ${err.error.errors[key].join(', ')}`)
                .join('\n');
              this.toastr.error(
                `Validation failed:\n${validationMessages}`,
                'Error',
              );
            } else {
              this.toastr.error(
                err.error?.title || err.message || 'Update failed',
                'Error',
              );
            }
          },
        });
    }
  }

  toFormData(data: any): FormData {
    const formData = new FormData();
    const isEdit =
      this.editId !== undefined &&
      this.editId !== null &&
      !isNaN(Number(this.editId)) &&
      Number(this.editId) > 0;

    // Fields allowed in UpdateBusinessLocationRequest (edit mode)
    const updateFields = [
      'id',
      'address',
      'pocName',
      'pocPhone',
      'email',
      'businessId',
      'cityId',
      'merchantID',
      'latitude',
      'longitude',
      'integrationCode',
      'images',
      'remimages',
    ];

    Object.keys(data).forEach((key) => {
      const value = data[key];

      // In edit mode, only process UpdateBusinessLocationRequest fields
      if (isEdit && !updateFields.includes(key)) {
        return;
      }

      if (key === 'images' && Array.isArray(value)) {
        value.forEach((file: File) => {
          if (file instanceof File) {
            // Create mode uses "Files", Edit mode uses "Images"
            const fieldName = isEdit ? 'Images' : 'Files';
            formData.append(fieldName, file, file.name);
          }
        });
      } else if (key === 'remimages' && Array.isArray(value)) {
        value.forEach((id: number) => {
          if (id != null && id !== undefined) {
            formData.append('RemImages', id.toString());
          }
        });
      } else if (Array.isArray(value) && !isEdit) {
        value.forEach((v) => {
          if (v !== null && v !== undefined) {
            formData.append(key, v.toString());
          }
        });
      } else if (value instanceof FileList && !isEdit) {
        Array.from(value).forEach((file) =>
          formData.append(key, file, file.name),
        );
      } else if (value !== null && value !== undefined) {
        if (key === 'locationId' || key === 'LocationId') {
          return;
        }

        if (
          value === '' ||
          (typeof value === 'string' && value.trim() === '')
        ) {
          if (key !== 'images' && key !== 'remimages') {
            return;
          }
        }

        const fieldMapping: { [key: string]: string } = {
          businessId: 'BusinessId',
          cityId: 'CityId',
          address: 'Address',
          latitude: 'Latitude',
          longitude: 'Longitude',
          integrationCode: 'IntegrationCode',
          pocName: 'PocName',
          pocPhone: 'PocPhone',
          email: 'Email',
        };
        const backendKey =
          fieldMapping[key] || key.charAt(0).toUpperCase() + key.slice(1);
        formData.append(backendKey, value.toString());
      }
    });

    if (isEdit) {
      if (this.editId) {
        formData.append('Id', this.editId.toString());
      }
    }

    return formData;
  }
  onCancel() {
    this.editId = undefined;
    $('#editDataModal').modal('hide');
  }
}
