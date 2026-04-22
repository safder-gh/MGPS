import { Component, inject, ViewChild } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { WorkshopServicesService } from '../WorkshopServices.service';
import { ToastrService } from 'ngx-toastr';
import { WorkshopServiceFormComponent } from '../WorkshopService-form/WorkshopService-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { WorkshopService } from '../WorkshopService.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Branch } from '../../branches/branch.model';
declare var $: any;
@Component({
  selector: 'app-WorkshopServices-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    WorkshopServiceFormComponent,
  ],
  templateUrl: './WorkshopServices-list.component.html',
  styleUrl: './WorkshopServices-list.component.css',
})
export class WorkshopServicesListComponent
  implements GenericListConfig<WorkshopService>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: WorkshopServicesService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }

  typeName: string = 'WorkshopService';
  title: string = 'Workshop Services';
  columns: ColumnDef<WorkshopService>[] = [
    { field: 'name', caption: 'WorkshopService Name', enableSearch: true },
    { field: 'description', caption: 'Description', enableSearch: true },
    { field: 'category', caption: 'Category', enableSearch: true },
  ];
  data: WorkshopService[] = [];
  selectedData: WorkshopService = {
    name: '',
    description: '',
    categoryId: '',
    category: '',
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<WorkshopService>>(this.typeName, id)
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
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
        },
      });
  }
  onAddNew() {
    this.selectedData = {
      name: '',
      description: '',
      categoryId: '',
      category: '',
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
  saveData(data: WorkshopService) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<WorkshopService>>(this.typeName, data)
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
      this.apiService
        .update<ApiResponse<WorkshopService>>(this.typeName, data.id!, data!)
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
