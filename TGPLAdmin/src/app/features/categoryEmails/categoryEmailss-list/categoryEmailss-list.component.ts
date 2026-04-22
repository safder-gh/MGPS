import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { categoryEmailssService } from '../categoryEmails.service';
import { ToastrService } from 'ngx-toastr';
import { categoryEmailsFormComponent } from '../categoryEmails-form/categoryEmails-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { categoryEmails } from '../categoryEmails.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-categoryEmailss-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    categoryEmailsFormComponent,
  ],
  templateUrl: './categoryEmailss-list.component.html',
  styleUrl: './categoryEmailss-list.component.css',
})
export class categoryEmailssListComponent
  implements GenericListConfig<categoryEmails>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: categoryEmailssService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'categoryEmails';
  title: string = 'categoryEmailss';
  columns: ColumnDef<categoryEmails>[] = [
    { field: 'name', caption: 'categoryEmails Name', enableSearch: true },
    { field: 'description', caption: 'Description', enableSearch: true },
  ];
  data: categoryEmails[] = [];
  selectedData: categoryEmails = {
    name: '',
    description: '',
    routes: [],
    users: [],
  } as const;
  onForword(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {}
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
    this.apiService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: categoryEmails) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<categoryEmails>>(this.typeName, data)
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
        .update<ApiResponse<categoryEmails>>(this.typeName, data.id!, data!)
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
            this.toastr.error(JSON.stringify(err));
            console.error('HTTP Status:', err.status);
            console.error('Status Text:', err.statusText);
            console.error('URL:', err.url);
            console.error('Error Body:', err.error); // often your API’s JSON
            console.error('Complete Error:', err); //
          },
        });
    }
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
