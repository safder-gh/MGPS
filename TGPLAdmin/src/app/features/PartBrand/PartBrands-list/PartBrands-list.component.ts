import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { PartBrandsService } from '../PartBrands.service';
import { ToastrService } from 'ngx-toastr';
import { PartBrandFormComponent } from '../PartBrand-form/PartBrand-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { PartBrand } from '../PartBrand.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-PartBrands-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PartBrandFormComponent,
  ],
  templateUrl: './PartBrands-list.component.html',
  styleUrl: './PartBrands-list.component.css',
})
export class PartBrandsListComponent implements GenericListConfig<PartBrand> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: PartBrandsService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'PartBrand';
  title: string = 'PartBrands';
  columns: ColumnDef<PartBrand>[] = [
    { field: 'name', caption: 'PartBrand Name', enableSearch: true },
    { field: 'description', caption: 'Description', enableSearch: true },
  ];
  data: PartBrand[] = [];
  selectedData: PartBrand = {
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
  saveData(data: PartBrand) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<PartBrand>>(this.typeName, data)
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
        .update<ApiResponse<PartBrand>>(this.typeName, data.id!, data!)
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
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
