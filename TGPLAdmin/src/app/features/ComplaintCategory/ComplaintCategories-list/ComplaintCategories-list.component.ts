import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ComplaintCategorysService } from '../ComplaintCategorys.service';
import { ToastrService } from 'ngx-toastr';
import { ComplaintCategoryFormComponent } from '../ComplaintCategory-form/ComplaintCategory-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { ComplaintCategory } from '../ComplaintCategory.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-ComplaintCategorys-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ComplaintCategoryFormComponent,
  ],
  templateUrl: './ComplaintCategories-list.component.html',
  styleUrl: './ComplaintCategories-list.component.css',
})
export class ComplaintCategoriesListComponent
  implements GenericListConfig<ComplaintCategory>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: ComplaintCategorysService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  typeName: string = 'ComplaintCategory';
  title: string = 'Complaint Categories';
  columns: ColumnDef<ComplaintCategory>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
    { field: 'description', caption: 'Description', enableSearch: true },
  ];
  data: ComplaintCategory[] = [];
  selectedData: ComplaintCategory = {
    name: '',
    description: '',
    routes: [],
    users: [],
  } as const;
  onForword(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<ComplaintCategory>>(this.typeName, id)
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
  saveData(data: ComplaintCategory) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<ComplaintCategory>>(this.typeName, data)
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
    } else {
      this.apiService
        .update<ApiResponse<ComplaintCategory>>(this.typeName, data.id!, data!)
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
