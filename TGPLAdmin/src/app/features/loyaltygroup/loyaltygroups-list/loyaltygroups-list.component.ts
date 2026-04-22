import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { loyaltygroupsService } from '../loyaltygroups.service';
import { ToastrService } from 'ngx-toastr';
import { loyaltygroupFormComponent } from '../loyaltygroup-form/loyaltygroup-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { loyaltygroup } from '../loyaltygroup.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;
@Component({
  selector: 'app-loyaltygroups-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    loyaltygroupFormComponent,
  ],
  templateUrl: './loyaltygroups-list.component.html',
  styleUrl: './loyaltygroups-list.component.css',
})
export class loyaltygroupsListComponent
  implements GenericListConfig<loyaltygroup>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: loyaltygroupsService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'loyaltygroup';
  title: string = 'Loyalty Groups';
  columns: ColumnDef<loyaltygroup>[] = [
    { field: 'groupName', caption: 'Name', enableSearch: true },
    { field: 'groupValue', caption: 'Value', enableSearch: true },
    { field: 'effectiveDate', caption: 'Effective Date', enableSearch: true },
  ];
  data: loyaltygroup[] = [];
  selectedData: loyaltygroup = {
    name: '',
    groupName: '',
    groupValue: 0,
    effectiveDate: this.addDayInDate(undefined, 1),
  } as const;
  actions: GenericActions<loyaltygroup>[] = [
    {
      label: 'Copy',
      icon: 'bi bi-copy',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'copy',
    },
    {
      label: 'Edit',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'edit',
    },

    {
      label: 'Delete',
      icon: 'bi bi-trash',
      class: 'btn btn-sm btn-outline-danger flex-fill',
      eventName: 'delete',
    },
  ];
  handleAction(event: { action: string; item: loyaltygroup }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'delete') {
      this.onDelete(event.item.id!);
    } else if (event.action == 'copy') {
      this.onCopy(event.item.id!);
    }
  }
  onCopy(id: number) {
    const entity = this.data.filter((u) => u.id == id)[0];
    entity.id = undefined;
    //entity.effectiveDate = new Date();
    this.selectedData = entity;
    $('#editDataModal').modal('show');
  }
  onEdit(id: number) {
    const entity = this.data.filter((u) => u.id == id)[0];
    if (!(new Date(entity.effectiveDate).getTime() > new Date().getTime())) {
      this.toastr.info('Only post dated Loyalty Group can be edited.');
    } else {
      this.selectedData = this.data.filter((u) => u.id == id)[0];
      $('#editDataModal').modal('show');
    }
  }
  onDelete(id: number) {
    const entity = this.data.filter((u) => u.id == id)[0];
    if (!(new Date(entity.effectiveDate).getTime() > new Date().getTime())) {
      this.toastr.info('Only post dated Loyalty Group can be deleted.');
    } else {
      this.apiService
        .delete<ApiResponse<loyaltygroup>>(`miscellaneous/${this.typeName}`, id)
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
  }
  onAddNew() {
    this.selectedData = {
      name: '',
      groupName: '',
      groupValue: 0,
      effectiveDate: this.addDayInDate(undefined, 1),
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    this.apiService.getAll(`miscellaneous/${this.typeName}`).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: loyaltygroup) {
    if (!(new Date(data.effectiveDate).getTime() > new Date().getTime())) {
      this.toastr.error('Effective date must be greater then current date.');
      return;
    }
    if (!data.id) {
      this.apiService
        .post<ApiResponse<loyaltygroup>>(`miscellaneous/${this.typeName}`, {
          GroupName: data.groupName,
          GroupValue: data.groupValue,
          EffectiveDate: data.effectiveDate,
        })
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
        .update<ApiResponse<loyaltygroup>>(
          `miscellaneous/${this.typeName}`,
          data.id!,
          {
            Id: data.id,
            GroupName: data.groupName,
            GroupValue: data.groupValue,
            EffectiveDate: data.effectiveDate,
          }
        )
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
  private addDayInDate(date: Date = new Date(), day: number): Date {
    let refDate = date;
    date = new Date(refDate.setDate(refDate.getDate() + day));
    return date;
  }
}
