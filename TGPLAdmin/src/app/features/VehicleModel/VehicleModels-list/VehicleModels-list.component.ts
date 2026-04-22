import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { VehicleModelsService } from '../VehicleModels.service';
import { ToastrService } from 'ngx-toastr';
import { VehicleModelFormComponent } from '../VehicleModel-form/VehicleModel-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { VehicleModel } from '../VehicleModel.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-VehicleModels-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    VehicleModelFormComponent,
  ],
  templateUrl: './VehicleModels-list.component.html',
  styleUrl: './VehicleModels-list.component.css',
})
export class VehicleModelsListComponent
  implements GenericListConfig<VehicleModel>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: VehicleModelsService,
    private toastr: ToastrService
  ) {
    this.loadData();
  }
  typeName: string = 'VehicleModel';
  title: string = 'Vehicle Models';
  columns: ColumnDef<VehicleModel>[] = [
    { field: 'name', caption: 'Vehicle Model', enableSearch: true },
    { field: 'year', caption: 'Year', enableSearch: true },
  ];
  data: VehicleModel[] = [];
  selectedData: VehicleModel = {
    name: '',
    year: 0,
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<VehicleModel>>(this.typeName, id)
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
  onAddNew() {
    this.selectedData = {
      name: '',
      year: 0,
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
  saveData(data: VehicleModel) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<VehicleModel>>(this.typeName, data)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.toastr.success(res.message);
              $('#editDataModal').modal('hide');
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
            $('#editDataModal').modal('hide');
          },
        });
    } else {
      this.apiService
        .update<ApiResponse<VehicleModel>>(this.typeName, data.id!, data!)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.toastr.success(res.message);
              $('#editDataModal').modal('hide');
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
