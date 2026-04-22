import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { PointDistributionsService } from '../PointDistributions.service';
import { ToastrService } from 'ngx-toastr';
import { PointDistributionFormComponent } from '../PointDistribution-form/PointDistribution-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { PointDistribution } from '../PointDistribution.model';
import { HttpErrorResponse } from '@angular/common/http';
import { calculationType } from '../../TaxSlab/TaxSlab-calculationType.enum';
import { CalculationType } from '../PointDistribution-CalculationType-enum';
declare var $: any;
@Component({
  selector: 'app-PointDistributions-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PointDistributionFormComponent,
  ],
  templateUrl: './PointDistributions-list.component.html',
  styleUrl: './PointDistributions-list.component.css',
})
export class PointDistributionsListComponent implements GenericListConfig<PointDistribution> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: PointDistributionsService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }
  typeName: string = 'PointDistribution';
  title: string = 'Point Distributions';
  columns: ColumnDef<PointDistribution>[] = [
    {
      field: 'businessCategoryName',
      caption: 'Business Category',
      enableSearch: true,
    },
    { field: 'businessName', caption: 'Business', enableSearch: true },
    {
      field: 'businessLocationName',
      caption: 'Business Location',
      enableSearch: true,
    },
    {
      field: 'deductionFromTotal',
      caption: 'Deduction From Total',
      enableSearch: true,
    },
    //  { field: 'cardHolder', caption: 'Card Holder', enableSearch: true },
    { field: 'cardOwner', caption: 'Card Owner', enableSearch: true },
    {
      field: 'calculationType',
      caption: 'Calculation Type',
      enableSearch: true,
    },
  ];
  data: PointDistribution[] = [];
  selectedData: PointDistribution = {
    name: '',
    calculationType: CalculationType.Amount,
    deductionFromTotal: true,
    // cardHolder: 0,
    cardOwner: 0,
    businessCategoryId: null,
    businessId: null,
    businessLocationId: null,
    businessName: null,
    businessCategoryName: null,
    businessLocationName: null,
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<PointDistribution>>(this.typeName, id)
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

  onAddNew() {
    this.selectedData = {
      name: '',
      calculationType: CalculationType.Amount,
      deductionFromTotal: true,
      // cardHolder: 0,
      cardOwner: 0,
      businessCategoryId: null,
      businessId: null,
      businessLocationId: null,
      businessName: null,
      businessCategoryName: null,
      businessLocationName: null,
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
  saveData(data: PointDistribution) {
    debugger;
    if (!data.id) {
      this.apiService
        .post<ApiResponse<PointDistribution>>(this.typeName, data)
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
        .update<ApiResponse<PointDistribution>>(this.typeName, data.id!, data!)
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
