import { Component, inject, OnInit } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { PointsSlabMastersService } from '../PointsSlabMasters.service';
import { ToastrService } from 'ngx-toastr';
import { PointsSlabMasterFormComponent } from '../PointsSlabMaster-form/PointsSlabMaster-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { PointsSlabMaster } from '../PointsSlabMaster.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { Router } from '@angular/router';
declare var $: any;
@Component({
  selector: 'app-PointsSlabMasters-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PointsSlabMasterFormComponent,
  ],
  templateUrl: './PointsSlabMasters-list.component.html',
  styleUrl: './PointsSlabMasters-list.component.css',
})
export class PointsSlabMastersListComponent
  implements OnInit, GenericListConfig<PointsSlabMaster>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: PointsSlabMastersService,
    private toastr: ToastrService,
    private router: Router,
  ) {
    this.loadData();
  }
  ngOnInit(): void {}
  typeName: string = 'PointsSlabMaster';
  title: string = 'Points Slab Master';
  columns: ColumnDef<PointsSlabMaster>[] = [
    { field: 'membershipName', caption: 'Membership', enableSearch: true },
    { field: 'activityName', caption: 'Activity', enableSearch: true },
    {
      field: 'active',
      caption: 'Active',
    },
    {
      field: 'businessCategoryName',
      caption: 'Category',
      enableSearch: true,
    },
    { field: 'businessName', caption: 'Business', enableSearch: true },
    {
      field: 'businessLocationName',
      caption: 'Location',
      enableSearch: true,
    },
    { field: 'effectiveFrom', caption: 'EffectiveFrom', enableSearch: true },
    { field: 'effectiveTo', caption: 'EffectiveTo', enableSearch: true },
  ];
  handleAction(event: { action: string; item: PointsSlabMaster }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'delete') {
      this.onDelete(event.item.id!);
    } else if (event.action == 'copy') {
      this.onCopy(event.item.id!);
    } else if (event.action == 'slabs') {
      this.router.navigate(['/points-slab-details'], {
        state: { data: event.item.id! }, // hidden
      });
    }
  }
  onCopy(id: number) {
    const entity = this.data.filter((u) => u.id == id)[0];
    entity.id = undefined;
    //entity.effectiveDate = new Date();
    this.selectedData = entity;
    $('#editDataModal').modal('show');
  }
  data: PointsSlabMaster[] = [];
  actions: GenericActions<PointsSlabMaster>[] = [
    {
      label: 'Slabs',
      icon: 'bi bi-bar-chart-steps',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'slabs',
    },
    {
      label: 'Copy',
      icon: 'bi bi-copy',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'copy',
    },
    {
      label: 'Edit',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'edit',
    },

    {
      label: 'Delete',
      icon: 'bi bi-trash',
      class: 'btn btn-sm btn-outline-danger flex-fill',
      eventName: 'delete',
    },
  ];
  selectedData: PointsSlabMaster = {
    name: '',
    membershipId: 0,
    activityId: 0,
    membershipName: '',
    activityName: '',
    businessCategoryId: null,
    businessId: null,
    businessLocationId: null,
    effectiveFrom: null,
    effectiveTo: null,
    businessName: null,
    businessCategoryName: null,
    businessLocationName: null,
    active: false,
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<PointsSlabMaster>>(this.typeName, id)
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
      membershipId: 0,
      activityId: 0,
      membershipName: '',
      activityName: '',
      businessCategoryId: null,
      businessId: null,
      businessLocationId: null,
      effectiveFrom: null,
      effectiveTo: null,
      businessName: null,
      businessCategoryName: null,
      businessLocationName: null,
      active: false,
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
  saveData(data: PointsSlabMaster) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<PointsSlabMaster>>(this.typeName, data)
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
        .update<ApiResponse<PointsSlabMaster>>(this.typeName, data.id!, data!)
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
