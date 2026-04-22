import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { DashboardCoverService } from '../DashboardCover.service';
import { ToastrService } from 'ngx-toastr';
import { DashboardCoverFormComponent } from '../DashboardCover-form/DashboardCover-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { DashboardCover } from '../DashboardCover.model';
import { HttpErrorResponse } from '@angular/common/http';
import { BaseComponent } from '../../../core/shared/base.component';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;
@Component({
  selector: 'app-Promotions-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    DashboardCoverFormComponent,
  ],
  templateUrl: './DashboardCover-list.component.html',
  styleUrl: './DashboardCover-list.component.css',
})
export class DashboardCoverListComponent
  extends BaseComponent
  implements GenericListConfig<DashboardCover>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: DashboardCoverService,
    private toastr: ToastrService,
  ) {
    super();
    this.loadData();
  }
  typeName: string = 'dashboard';
  title: string = 'Dashboard Cover';
  actions: GenericActions<DashboardCover>[] = [
    {
      label: 'Delete',
      icon: 'bi bi-trash',
      class: 'btn btn-sm btn-outline-danger flex-fill',
      eventName: 'delete',
    },
  ];
  columns: ColumnDef<DashboardCover>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
    {
      field: 'imageUrl',
      caption: 'Source',
      enableSearch: true,
      fieldType: 'image',
    },
    // { field: 'description', caption: 'Description', enableSearch: true },
    // { field: 'startDate', caption: 'Start', enableSearch: true },
    // { field: 'endDate', caption: 'End', enableSearch: true },
  ];
  data: DashboardCover[] = [];
  selectedData: DashboardCover = {
    name: '',
  } as const;
  handleAction(event: { action: string; item: DashboardCover }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'delete') {
      this.onDelete(event.item.id!);
    }
  }
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<DashboardCover>>(this.typeName, id)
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
      startDate: new Date(),
      endDate: new Date(),
      images: [],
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
  saveData(data: DashboardCover) {
    if (data.remimages) {
      data.remimages = data.remimages.filter((img) => img != null);
    }

    if (!data.id) {
      this.apiService
        .post<
          ApiResponse<DashboardCover>
        >(`${this.typeName}?IsCurrentlyActive=true`, this.toFormData(data))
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
        .update<
          ApiResponse<DashboardCover>
        >(this.typeName, data.id!, this.toFormData(data))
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
            console.error('HTTP Status:', err.status);
            console.error('Status Text:', err.statusText);
            console.error('URL:', err.url);
            console.error('Error Body:', err.error); // often your API’s JSON
            console.error('Complete Error:', err); //
          },
        });
    }
  }
  toFormData(obj: DashboardCover): FormData {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (value instanceof FileList) {
        Array.from(value).forEach((file) =>
          formData.append(key, file, file.name),
        );
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });
    // for (const [key, value] of (formData as any).entries()) {
    //   console.log(key, value);
    // }
    return formData;
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
