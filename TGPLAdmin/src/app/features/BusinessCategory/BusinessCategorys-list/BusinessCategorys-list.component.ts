import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { BusinessCategorysService } from '../BusinessCategorys.service';
import { ToastrService } from 'ngx-toastr';
import { BusinessCategoryFormComponent } from '../BusinessCategory-form/BusinessCategory-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { BusinessCategory } from '../BusinessCategory.model';
import { HttpErrorResponse } from '@angular/common/http';

declare var $: any;

@Component({
  selector: 'app-BusinessCategorys-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    BusinessCategoryFormComponent,
  ],
  templateUrl: './BusinessCategorys-list.component.html',
  styleUrl: './BusinessCategorys-list.component.css',
})
export class BusinessCategorysListComponent
  implements GenericListConfig<BusinessCategory>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);

  constructor(
    private apiService: BusinessCategorysService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }

  typeName: string = 'BusinessCategory';
  title: string = 'Business Category';

  columns: ColumnDef<BusinessCategory>[] = [
    { field: 'name', caption: 'Category', enableSearch: true },
  ];

  data: BusinessCategory[] = [];
  selectedData: BusinessCategory = {
    name: '',
    description: '',
    routes: [],
    users: [],
  } as const;

  toFormData(obj: BusinessCategory): FormData {
    const formData = new FormData();

    // Backend [FromForm] contract keys
    if (obj.id) {
      formData.append('Id', obj.id.toString());
    }

    formData.append('Name', (obj.name ?? '').toString());

    // Optional logo file
    const logo = obj.logoURL as any;

    if (logo instanceof File) {
      formData.append('LogoURL', logo, logo.name);
    } else if (logo instanceof FileList && logo.length > 0) {
      const file = logo.item(0);
      if (file) {
        formData.append('LogoURL', file, file.name);
      }
    } else if (Array.isArray(logo) && logo.length > 0 && logo[0] instanceof File) {
      const file = logo[0];
      formData.append('LogoURL', file, file.name);
    }

    return formData;
  }

  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }

  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<BusinessCategory>>(this.typeName, id)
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
    this.selectedData = {
      name: '',
      routes: [],
      description: '',
      users: [],
    } as const;
    $('#editDataModal').modal('show');
  }

  loadData() {
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  saveData(data: BusinessCategory) {
    const formData = this.toFormData(data);

    if (!data.id) {
      // Create => POST + FormData
      this.apiService
        .post<ApiResponse<BusinessCategory>>(this.typeName, formData)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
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
      // Update => PUT + FormData (important for [FromForm])
      this.apiService
        .update<ApiResponse<BusinessCategory>>(this.typeName, data.id, formData)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              this.loadData();
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    }
  }

  onCancel() {
    $('#editDataModal').modal('hide');
  }
}