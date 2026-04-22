import { Component } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { FormsModule } from '@angular/forms';
import { BranchFormComponent } from '../branch-form/branch-form.component';
import { BranchService } from '../branch.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { Branch } from '../branch.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-branches-list',
  imports: [
    GenericListComponent,
    ModalComponent,
    FormsModule,
    BranchFormComponent,
  ],
  templateUrl: './branches-list.component.html',
  styleUrl: './branches-list.component.css',
})
export class BranchesListComponent implements GenericListConfig<Branch> {
  constructor(
    private apiService: BranchService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'branch';
  title: string = 'Branch';
  columns: ColumnDef<Branch>[] = [
    { field: 'name', caption: 'Branch Name', enableSearch: true },
    { field: 'address', caption: 'Address', enableSearch: true },
    { field: 'city', caption: 'City', enableSearch: true },
    { field: 'contactNumber', caption: 'Contact Number', enableSearch: true },
    { field: 'province', caption: 'Province', enableSearch: true },
  ];
  data: Branch[] = [];
  selectedData: Branch = {
    name: '',
    address: '',
    cityId: '',
    users: [],
    services: [],
    dayRanges: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Branch>>(this.typeName, id).subscribe({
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
      address: '',
      cityId: '',
      users: [],
      services: [],
      dayRanges: [],
    } as const;
    $('#editDataModal').modal('show');
  }
  onCancel() {
    $('#editDataModal').modal('hide');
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
  saveData(data: Branch) {
    if (!data.id) {
      this.apiService.post<ApiResponse<Branch>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<Branch>>(this.typeName, data.id!, data!)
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
}
