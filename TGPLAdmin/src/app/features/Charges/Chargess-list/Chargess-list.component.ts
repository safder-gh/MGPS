import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ChargessService } from '../Chargess.service';
import { ToastrService } from 'ngx-toastr';
import { ChargesFormComponent } from '../Charges-form/Charges-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Charges } from '../Charges.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-Chargess-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ChargesFormComponent,
  ],
  templateUrl: './Chargess-list.component.html',
  styleUrl: './Chargess-list.component.css',
})
export class ChargessListComponent implements GenericListConfig<Charges> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: ChargessService, private toastr: ToastrService) {
    this.loadData();
  }
  typeName: string = 'Charges';
  title: string = 'Charges';
  columns: ColumnDef<Charges>[] = [
    { field: 'name', caption: 'Charges', enableSearch: true },
  ];
  data: Charges[] = [];
  selectedData: Charges = {
    name: '',
    description: '',
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
      this.apiService.delete<ApiResponse<Charges>>(this.typeName, id).subscribe({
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
  saveData(data: Charges) {
    if (!data.id) {
      this.apiService.post<ApiResponse<Charges>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<Charges>>(this.typeName, data.id!, data!)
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