import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ManufacturersService } from '../Manufacturers.service';
import { ToastrService } from 'ngx-toastr';
import { ManufacturerFormComponent } from '../Manufacturer-form/Manufacturer-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Manufacturer } from '../Manufacturer.model';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-Manufacturers-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ManufacturerFormComponent,
  ],
  templateUrl: './Manufacturers-list.component.html',
  styleUrl: './Manufacturers-list.component.css',
})
export class ManufacturersListComponent implements GenericListConfig<Manufacturer> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: ManufacturersService, private toastr: ToastrService) {
    this.loadData();
  }
  typeName: string = 'Manufacturer';
  title: string = 'Manufacturers';
  columns: ColumnDef<Manufacturer>[] = [
    { field: 'name', caption: 'Manufacturer Name', enableSearch: true },
  ];
  data: Manufacturer[] = [];
  selectedData: Manufacturer = {
    Name: '',
    name: '',
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Manufacturer>>(this.typeName, id).subscribe({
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
      Name: '',
      name: '',
      routes: [],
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
  saveData(data: Manufacturer) {
    if (!data.id) {
      this.apiService.post<ApiResponse<Manufacturer>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<Manufacturer>>(this.typeName, data.id!, data!)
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