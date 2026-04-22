import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { BusnissService } from '../Busniss.service';
import { ToastrService } from 'ngx-toastr';
import { BusnisFormComponent } from '../Busnis-form/Busnis-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Busnis } from '../Busnis.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Base } from '../../../core/shared/base.model';

declare var $: any;

@Component({
  selector: 'app-Busniss-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    BusnisFormComponent,
  ],
  templateUrl: './Busniss-list.component.html',
  styleUrl: './Busniss-list.component.css',
})
export class BusnissListComponent implements GenericListConfig<Busnis> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);

  constructor(
    private apiService: BusnissService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }

  typeName: string = 'Business';
  title: string = 'Business';

  columns: ColumnDef<Busnis>[] = [
    { field: 'name',                 caption: 'Business Name', enableSearch: true },
    { field: 'businessCategoryName', caption: 'Category',      enableSearch: true },
     { field: 'integrationCode', caption: 'Integration Code', enableSearch: true },
    { field: 'cityName',             caption: 'City',          enableSearch: true },
  ];

  data: Busnis[] = [];
  selectedData: Busnis = this.emptyModel();

 toFormData(obj: Busnis): FormData {
  const formData = new FormData();
  const isEdit = obj.id && obj.id > 0;

  // Logo — both create & edit (pehle declare karo)
  const logo = obj.logoUrl as any;
  const logoFile = logo instanceof File ? logo
    : (logo instanceof FileList && logo.length > 0) ? logo.item(0)!
    : (Array.isArray(logo) && logo.length > 0 && logo[0] instanceof File) ? logo[0]
    : null;

  if (isEdit) {
    formData.append('Id',                 obj.id!.toString());
    formData.append('Name',               (obj.name ?? '').toString());
    formData.append('BusinessCategoryId', (obj.businessCategoryId ?? 0).toString());
    formData.append('CityId',             (obj.cityId ?? 0).toString());
    if (obj.integrationCode) formData.append('IntegrationCode', obj.integrationCode);
  } else {
    formData.append('Name',               (obj.name ?? '').toString());
    formData.append('BusinessCategoryId', (obj.businessCategoryId ?? 0).toString());
    formData.append('CityId',             (obj.cityId ?? 0).toString());
    formData.append('Address',            (obj.address ?? '').toString());
    formData.append('Latitude',           (obj.latitude  ?? 0).toString());
    formData.append('Longitude',          (obj.longitude ?? 0).toString());
    if (obj.integrationCode) formData.append('IntegrationCode', obj.integrationCode);
    if (obj.pocName)         formData.append('PocName',         obj.pocName);
    if (obj.pocPhone)        formData.append('PocPhone',        obj.pocPhone);
    if (obj.email)           formData.append('Email',           obj.email);

    const files = obj.files as any;
    if (Array.isArray(files)) {
      files.forEach((file: File) => {
        if (file instanceof File) formData.append('Files', file, file.name);
      });
    }
  }

  if (logoFile) formData.append('LogoURL', logoFile, logoFile.name);

  return formData;
}
  onEdit(id: number) {
    this.selectedData = this.data.find((u) => u.id === id)!;
    $('#editDataModal').modal('show');
  }

  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Busnis>>(this.typeName, id).subscribe({
      next: (res) => {
        if (res.responseStatus == 0) {
          this.toastr.error(res.message);
        } else {
          this.toastr.success(res.message);
          this.loadData();
        }
      },
      error: (err: HttpErrorResponse) => this.toastr.error(err.message, 'Error'),
    });
  }

  onAddNew() {
    this.selectedData = this.emptyModel();
    $('#editDataModal').modal('show');
  }

  loadData() {
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => (this.data = res.data),
      error: (err: HttpErrorResponse) => this.toastr.error(err.message, 'Error'),
    });
  }

  saveData(data: Busnis) {
    const formData = this.toFormData(data);

    if (!data.id) {
      this.apiService.post<ApiResponse<Busnis>>(this.typeName, formData).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#editDataModal').modal('hide');
            this.toastr.success(res.message);
            this.loadData();
          }
        },
        error: (err: HttpErrorResponse) => this.toastr.error(err.message, 'Error'),
      });
    } else {
      this.apiService.update<ApiResponse<Busnis>>(this.typeName, data.id, formData).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#editDataModal').modal('hide');
            this.toastr.success(res.message);
            this.loadData();
          }
        },
        error: (err: HttpErrorResponse) => this.toastr.error(err.message, 'Error'),
      });
    }
  }

  onCancel() {
    $('#editDataModal').modal('hide');
  }

  private emptyModel(): Busnis {
    return { name: '', address: '', businessCategoryId: 0, cityId: 0 } as Busnis;
  }
}