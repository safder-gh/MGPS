import { Component, inject, OnInit } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { PointsSlabDetailsService } from '../PointsSlabDetails.service';
import { ToastrService } from 'ngx-toastr';
import { PointsSlabDetailFormComponent } from '../PointsSlabDetail-form/PointsSlabDetail-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { PointsSlabDetail } from '../PointsSlabDetail.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Base } from '../../../core/shared/base.model';
import { PointsSlabMastersService } from '../../PointsSlabMaster/PointsSlabMasters.service';
import { PointsSlabMaster } from '../../PointsSlabMaster/PointsSlabMaster.model';
declare var $: any;
@Component({
  selector: 'app-PointsSlabDetails-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PointsSlabDetailFormComponent,
  ],
  templateUrl: './PointsSlabDetails-list.component.html',
  styleUrl: './PointsSlabDetails-list.component.css',
})
export class PointsSlabDetailsListComponent
  implements OnInit, GenericListConfig<PointsSlabDetail>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: PointsSlabDetailsService,
    private masterService: PointsSlabMastersService,
    private toastr: ToastrService,
  ) {
    this.loadMasterData();
  }
    showAddNew:boolean=true;
  ngOnInit(): void {
    const navState = history.state;
    if (navState && navState.data) {
      this.selectedMasterId = navState.data;
      this.GetMaster(this.selectedMasterId);
      this.onBaseSelect(this.selectedMasterId);
    }
  }
  masterData: Base[] = [];
  selectedMasterId: number = 0;

  typeName: string = 'PointsSlabDetail';
  title: string = 'Points Slab Details';
  columns: ColumnDef<PointsSlabDetail>[] = [
    { field: 'masterName', caption: 'Master', enableSearch: true },
    { field: 'minValue', caption: 'Min Value', enableSearch: true },
    { field: 'maxValue', caption: 'Max Value', enableSearch: true },
    { field: 'pointsFactor', caption: 'Points', enableSearch: true },
    { field: 'coinsFactor', caption: 'Coins', enableSearch: true },
    {
      field: 'spendingValueForPoints',
      caption: 'Spending Points',
      enableSearch: true,
    },
    {
      field: 'spendingValueForCoins',
      caption: 'Spending Coins',
      enableSearch: true,
    },
  ];
  data: PointsSlabDetail[] = [];
  selectedData: PointsSlabDetail = {
    name: '',
    masterId: 0,
    minValue: 0,
    maxValue: 0,
    pointsFactor: 0,
    coinsFactor: 0,
    spendingValueForPoints: 0,
    spendingValueForCoins: 0,
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }

  onBaseSelect(masterId: number) {
    this.selectedMasterId = masterId;

    if (!masterId || masterId === 0) {
      this.loadData();
      this.showAddNew = this.data.length === 0;
      return;
    }

    this.apiService.getByMasterId(this.typeName, masterId).subscribe({
      next: (res) => {
        const data = res.data;
        this.showAddNew = data.length === 0;
        data.forEach((item: any) => {
          (item as any)['actions'] = [
            {
              label: 'Edit',
              icon: 'bi-pencil',
              class: 'btn btn-sm btn-outline-primary flex-fill',
              eventName: 'update',
            },
          ];
        });

        if (data.length > 1) {
          const lastIndex = data.length - 1;
          (data[lastIndex] as any)['actions'].push({
            label: 'Delete',
            icon: 'bi-trash',
            class: 'btn btn-sm btn-outline-danger flex-fill',
            eventName: 'delete',
          });
        }

        this.data = data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<PointsSlabDetail>>(this.typeName, id)
      .subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            this.toastr.success(res.message);
            if (this.selectedMasterId && this.selectedMasterId !== 0) {
              this.onBaseSelect(this.selectedMasterId);
            } else {
              this.loadData();
            }
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }
  GetMaster(id: number) {
    this.masterService
      .get<ApiResponse<PointsSlabMaster>>(`pointsslabmaster/${id}`)
      .subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            this.toastr.success(res.message);
            this.title = `Activity : ${res.data.activityName} :: Membership : ${res.data.membershipName}`;
            console.log(JSON.stringify(res.data));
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
     masterId: this.selectedMasterId,
      minValue: 0,
      maxValue: 0,
      pointsFactor: 0,
      coinsFactor: 0,
      spendingValueForPoints: 0,
      spendingValueForCoins: 0,
      routes: [],
      users: [],
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => {
        this.data = res.data;
                this.showAddNew = this.data.length == 0;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadMasterData() {
    this.masterService.getAll('PointsSlabMaster').subscribe({
      next: (res) => {
        this.masterData = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: PointsSlabDetail) {
    const maxValueNum =
      typeof data.maxValue === 'number' ? data.maxValue : Number(data.maxValue);
    const maxValue =
      data.maxValue === 0 ||
      data.maxValue === undefined ||
      data.maxValue === null ||
      isNaN(maxValueNum)
        ? null
        : maxValueNum;

    if (!data.id) {
      const createRequest = {
        ...data,
        maxValue: maxValue,
      };

      this.apiService
        .post<ApiResponse<PointsSlabDetail>>(this.typeName, createRequest)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              if (this.selectedMasterId && this.selectedMasterId !== 0) {
                this.onBaseSelect(this.selectedMasterId);
              } else {
                this.loadData();
              }
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    } else {
      const updateRequest = {
        id: Number(data.id),
        masterId: Number(data.masterId),
        minValue: Number(data.minValue) || 0,
        maxValue: maxValue,
        pointsFactor: Number(data.pointsFactor),
        coinsFactor: Number(data.coinsFactor),
        spendingValueForPoints: Number(data.spendingValueForPoints) || 1,
        spendingValueForCoins: Number(data.spendingValueForCoins) || 1,
      };

      if (!updateRequest.id || updateRequest.id < 1) {
        this.toastr.error('Invalid Slab Detail ID');
        return;
      }
      if (!updateRequest.masterId || updateRequest.masterId < 1) {
        this.toastr.error('Master is required');
        return;
      }
      if (!updateRequest.pointsFactor || updateRequest.pointsFactor <= 0) {
        this.toastr.error('Points Factor must be greater than zero');
        return;
      }
      if (!updateRequest.coinsFactor || updateRequest.coinsFactor <= 0) {
        this.toastr.error('Coins Factor must be greater than zero');
        return;
      }
      if (
        !updateRequest.spendingValueForPoints ||
        updateRequest.spendingValueForPoints < 1
      ) {
        this.toastr.error(
          'Spending Value For Points must be greater than zero',
        );
        return;
      }
      if (
        !updateRequest.spendingValueForCoins ||
        updateRequest.spendingValueForCoins < 1
      ) {
        this.toastr.error('Spending Value For Coins must be greater than zero');
        return;
      }

      this.apiService
        .update<
          ApiResponse<PointsSlabDetail>
        >(this.typeName, data.id!, updateRequest)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              if (this.selectedMasterId && this.selectedMasterId !== 0) {
                this.onBaseSelect(this.selectedMasterId);
              } else {
                this.loadData();
              }
            }
          },
          error: (err: HttpErrorResponse) => {
            if (err.error && err.error.errors) {
              const validationErrors = err.error.errors;
              let errorMessage = 'Validation errors:\n';
              Object.keys(validationErrors).forEach((key) => {
                errorMessage += `${key}: ${validationErrors[key].join(', ')}\n`;
              });
              this.toastr.error(errorMessage, 'Validation Error');
            } else {
              this.toastr.error(err.message || 'An error occurred', 'Error');
            }
          },
        });
    }
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
