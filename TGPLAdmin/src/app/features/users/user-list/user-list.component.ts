import { Component } from '@angular/core';
import { UserService } from '../user.service';
import { ToastrService } from 'ngx-toastr';
import { User } from '../user.model';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { FormsModule } from '@angular/forms';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { ColumnDef } from '../../../core/shared/columns.model';
import { UserFormComponent } from '../user-form/user-form.component';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { AuthService } from '../../../core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { BranchService } from '../../branches/branch.service';

declare var $: any;
@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    UserFormComponent,
  ],
})
export class UserListComponent implements GenericListConfig<User> {
  typeName: string = 'user';
  title: string = 'Users';
  data: User[] = [];
  selectedData: User = {
    membership: '',
    id: 0,
    coins: 0,
    points: 0,
    email: '',
    city: '',
    referralCode: '',
    name: '',
    userFriendlyName: '',
    address: '',
    cityId: 0,
    needToPasswordChange: false,
    hasGlobalAccess: false,
    branches: [],
    routes: [],
    roles: [],
    addedOn: '',
  } as const;
  readonly columns: ColumnDef<User>[] = [
    { field: 'name', caption: 'User Name', enableSearch: true },
    { field: 'userFriendlyName', caption: 'Display Name', enableSearch: true },
    { field: 'email', caption: 'Email', enableSearch: true },
  ];
  constructor(
    private apiService: UserService,
    private auth: AuthService,
    private toastr: ToastrService,
    private branchService: BranchService
  ) {
    this.loadData();
    this.branchService.branchChangeSubject.subscribe((res) => {
      this.loadData();
    });
  }

  actions: GenericActions<User>[] = [
    {
      label: 'Edit',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'edit',
    },
    {
      label: 'Reset Password',
      icon: 'bi bi-gear',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'reset',
    },
    {
      label: 'Delete',
      icon: 'bi bi-trash',
      class: 'btn btn-sm btn-outline-danger flex-fill',
      eventName: 'delete',
    },
  ];
  handleAction(event: { action: string; item: User }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'delete') {
      this.onDelete(event.item.id!);
    } else if (event.action == 'reset') {
      this.onReset(event.item.id!);
    }
  }
  onReset(id: number) {
    this.apiService.resetPassword<ApiResponse<User>>(id).subscribe({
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
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<User>>(this.typeName, id).subscribe({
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
  loadData() {
    this.apiService.getByBranchId(this.branchService.currentBranch).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  saveData(data: User) {
    if (!(data.branches.length > 0)) {
      this.toastr.error('Select atleast one branch.');
      return;
    }
    if (!(data.roles.length > 0)) {
      this.toastr.error('Select atleast one role.');
      return;
    }
    if (!data.id) {
      this.apiService
        .post<ApiResponse<User>>(`${this.typeName}/byadmin`, data)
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
    } else {
      this.apiService
        .update<ApiResponse<User>>(`${this.typeName}/byadmin`, data.id!, data!)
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
  onAddNew() {
    this.selectedData = {
      membership: '',
      id: 0,
      coins: 0,
      points: 0,
      email: '',
      city: '',
      referralCode: '',
      name: '',
      userFriendlyName: '',
      address: '',
      cityId: 0,
      needToPasswordChange: false,
      hasGlobalAccess: false,
      branches: [],
      routes: [],
      roles: [],
      addedOn: '',
    } as const;
    $('#editDataModal').modal('show');
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
