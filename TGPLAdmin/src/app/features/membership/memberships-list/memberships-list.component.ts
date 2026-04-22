import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { membershipsService } from '../memberships.service';
import { ToastrService } from 'ngx-toastr';
import { membershipFormComponent } from '../membership-form/membership-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { membership } from '../membership.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;
@Component({
  selector: 'app-memberships-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    membershipFormComponent,
  ],
  templateUrl: './memberships-list.component.html',
  styleUrl: './memberships-list.component.css',
})
export class membershipsListComponent implements GenericListConfig<membership> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: membershipsService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }
  showAddNew: boolean = true;
  typeName: string = 'membership';
  title: string = 'Membership';
  columns: ColumnDef<membership>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
    { field: 'minValue', caption: 'Minimum Value', enableSearch: true },
    { field: 'maxValue', caption: 'Maximum Value', enableSearch: true },
    //{ field: 'amountFactor', caption: 'Amount Factor', enableSearch: true },
  ];
  actions: GenericActions<membership>[] = [
    {
      label: 'Edit',
      icon: 'bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'update',
    },
  ];
  data: membership[] = [];
  selectedData: membership = {
    name: '',
    minValue: 0,
    maxValue: undefined,
    amountFactor: 0,
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<membership>>(this.typeName, id)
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
      minValue: 0,
      maxValue: undefined,
      amountFactor: 0,
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => {
        res.data[res.data.length - 1]['actions'] = [
          {
            label: 'Edit',
            icon: 'bi-pencil',
            class: 'btn btn-sm btn-outline-primary flex-fill',
            eventName: 'update',
          },
          {
            label: 'Delete',
            icon: 'bi-trash',
            class: 'btn btn-sm btn-outline-danger flex-fill',
            eventName: 'delete',
          },
        ];
        this.data = res.data;
        this.showAddNew = this.data.length == 0;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: membership) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<membership>>(this.typeName, data)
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
        .update<ApiResponse<membership>>(this.typeName, data.id!, data!)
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
