import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { TaxSlabsService } from '../TaxSlabs.service';
import { ToastrService } from 'ngx-toastr';
import { TaxSlabFormComponent } from '../TaxSlab-form/TaxSlab-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { TaxSlab } from '../TaxSlab.model';
import { HttpErrorResponse } from '@angular/common/http';
import { calculationType } from '../TaxSlab-calculationType.enum';
declare var $: any;
@Component({
  selector: 'app-TaxSlabs-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    TaxSlabFormComponent,
  ],
  templateUrl: './TaxSlabs-list.component.html',
  styleUrl: './TaxSlabs-list.component.css',
})
export class TaxSlabsListComponent implements GenericListConfig<TaxSlab> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: TaxSlabsService, private toastr: ToastrService) {
    this.loadData();
  }
  typeName: string = 'TaxSlab';
  title: string = 'Tax Slabs';
  columns: ColumnDef<TaxSlab>[] = [
    { field: 'activityName', caption: 'Activity Name', enableSearch: true },
    { field: 'minValue', caption: 'Min Value', enableSearch: true },
     { field: 'maxValue', caption: 'Max Value', enableSearch: true },
      { field: 'amount', caption: 'Amount', enableSearch: true },
  ];
  data: TaxSlab[] = [];
  selectedData: TaxSlab = {
     name: '',
       activityId: 0,
         minValue: 0,
         maxValue: null,
         type: calculationType.Percentage,
         amount: 0,
         activityName: '',
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {}
  onAddNew() {
    this.selectedData = {
      name: '',
        activityId: 0,
          minValue: 0,
          maxValue: null,
          type: calculationType.Percentage,
          amount: 0,
          activityName: '',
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
  saveData(data: TaxSlab) {
    if (!data.id) {
      this.apiService.post<ApiResponse<TaxSlab>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<TaxSlab>>(this.typeName, data.id!, data!)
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