import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { StaticContentsService } from '../StaticContents.service';
import { ToastrService } from 'ngx-toastr';
import { StaticContentFormComponent } from '../StaticContent-form/StaticContent-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { StaticContent } from '../StaticContent.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-StaticContents-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    StaticContentFormComponent,
  ],
  templateUrl: './StaticContents-list.component.html',
  styleUrl: './StaticContents-list.component.css',
})
export class StaticContentsListComponent
  implements GenericListConfig<StaticContent>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: StaticContentsService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'StaticContent';
  title: string = 'Static Contents';
  columns: ColumnDef<StaticContent>[] = [
    { field: 'page', caption: 'Page', enableSearch: true },
    { field: 'title', caption: 'Title', enableSearch: true },
    { field: 'startDate', caption: 'Start Date', enableSearch: true },
    { field: 'endDate', caption: 'End Date', enableSearch: true },
  ];
  data: StaticContent[] = [];
  selectedData: StaticContent = {
    name: '',
    page: '',
    type: 0,
    title: '',
    source: '',
    startDate: new Date().toISOString().substring(0, 10),
    endDate: new Date().toISOString().substring(0, 10),
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<StaticContent>>(this.typeName, id)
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
      page: '',
      type: 0,
      title: '',
      source: '',
      startDate: new Date().toISOString().substring(0, 10),
      endDate: new Date().toISOString().substring(0, 10),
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
  saveData(data: StaticContent) {
    const regex = /^[A-Za-z--]+$/;
    data.page = data.page.toLowerCase();
    if (!regex.test(data.page)) {
      this.toastr.error('Page can have only alphabet (a-z) , underscore (-).');
      return;
    }
    if (
      data.startDate &&
      new Date(data.startDate).setHours(0, 0, 0, 0) <
        new Date().setHours(0, 0, 0, 0)
    ) {
      this.toastr.info("Start Date can'n be less then current date.");
      return;
    }
    if (
      (data.startDate &&
        data.endDate &&
        new Date(data.endDate) < new Date(data.startDate)) ||
      (data.endDate && new Date(data.endDate) < new Date())
    ) {
      this.toastr.info('End Date should be greater then current date.');
      return;
    }
    if (!data.id) {
      this.apiService
        .post<ApiResponse<StaticContent>>(this.typeName, data)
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
        .update<ApiResponse<StaticContent>>(this.typeName, data.id!, data!)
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
