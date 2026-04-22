import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { RolesService } from '../roles.service';
import { ToastrService } from 'ngx-toastr';
import { RoleFormComponent } from '../role-form/role-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Role } from '../role.model';
import { HttpErrorResponse } from '@angular/common/http';

declare var $: any;
@Component({
  selector: 'app-roles-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    RoleFormComponent,
  ],
  templateUrl: './roles-list.component.html',
  styleUrl: './roles-list.component.css',
})
export class RolesListComponent implements GenericListConfig<Role> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: RolesService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }
  typeName: string = 'role';
  title: string = 'Roles';
  columns: ColumnDef<Role>[] = [
    { field: 'name', caption: 'Role Name', enableSearch: true },
    { field: 'description', caption: 'Description', enableSearch: true },
  ];
  data: Role[] = [];
  selectedData: Role = {
    name: '',
    description: '',
    routes: [],
    users: [],
    permissions: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    if (this.data.length == 1) {
      this.toastr.info("Last Role can't be deleted.");
      return;
    }
    this.apiService.delete<ApiResponse<Role>>(this.typeName, id).subscribe({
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
      routes: [],
      description: '',
      users: [],
      permissions: [],
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    this.apiService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: Role) {
    if (!(data.routes.length > 0)) {
      this.toastr.error('Select atleast one route.');
      return;
    }
    if (!data.id) {
      this.apiService.post<ApiResponse<Role>>(this.typeName, data).subscribe({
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
    } else {
      this.apiService
        .update<ApiResponse<Role>>(this.typeName, data.id!, data!)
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
