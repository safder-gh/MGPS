import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ServiceAppointmentRequestsService } from '../ServiceAppointmentRequests.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { ServiceAppointmentRequest } from '../ServiceAppointmentRequest.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { ServiceAppointmentStatus } from '../serviceappointment-status.enum';
import { Base } from '../../../core/shared/base.model';
import { FormField } from '../../../core/shared/form-field.model';
import { BranchService } from '../../branches/branch.service';
import { ServiceAppointmentRequestFormComponent } from '../ServiceAppointmentRequest-form/ServiceAppointmentRequest-form.component';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { GenericViewComponent } from '../../../core/shared/generic-view/generic-view.component';
declare var $: any;
@Component({
  selector: 'app-ServiceAppointmentRequests-list',
  imports: [
    FormsModule,
    GenericListComponent,
    ServiceAppointmentRequestFormComponent,
    ModalComponent,
    GenericViewComponent,
  ],
  templateUrl: './ServiceAppointmentRequests-list.component.html',
  styleUrl: './ServiceAppointmentRequests-list.component.css',
})
export class ServiceAppointmentRequestsListComponent
  implements GenericListConfig<ServiceAppointmentRequest>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: ServiceAppointmentRequestsService,
    private toastr: ToastrService,
    private branchService: BranchService
  ) {
    this.loadAlStatuses();
    this.loadData();
    this.branchService.branchChangeSubject.subscribe((res) => {
      this.branchService.currentBranch = res;
      this.loadData();
    });
  }
  statuses: Base[] = [];
  defaultValues: { key: string; value: string }[] | undefined = [
    { key: 'statusId', value: '0' },
    { key: 'branchId', value: '0' },
  ];
  ViewFields: FormField<any>[] = [
    {
      key: 'oldStatus',
      label: 'Old Status',
      type: 'text',
    },
    {
      key: 'newStatus',
      label: 'New Status',
      type: 'text',
    },
    {
      key: 'remarks',
      label: 'Notes',
      type: 'text',
    },
  ];
  ViewModel: any;
  filters: FormField<ServiceAppointmentRequest>[] = [
    {
      key: 'statusId',
      label: 'Status',
      type: 'select',
      options: this.statuses,
      selectInfo: {
        displayField: 'name',
        valueField: 'id',
        selectedOption: 0,
      },
      required: true,
    },
  ];
  typeName: string = 'ServiceAppointmentRequest';
  title: string = 'Appointment';
  columns: ColumnDef<ServiceAppointmentRequest>[] = [
    { field: 'documentNumber', caption: 'Ref#', enableSearch: true },
    { field: 'numberPlate', caption: 'Vehicle', enableSearch: true },
    { field: 'status', caption: 'Status', enableSearch: true },
    { field: 'branch', caption: 'Branch', enableSearch: true },
    {
      field: 'customer',
      caption: 'Customer',
      fieldType: 'popover',
      popover: {
        caption: '<i class="bi bi-person-fill"></i>',
        entity: 'customer',
        headerField: 'userFriendlyName',
        fields: ['email', 'name', 'address', 'city'],
      },
      enableSearch: true,
    },
    { field: 'onDated', caption: 'Dated', enableSearch: true },
    { field: 'requestedOn', caption: 'Requested On', enableSearch: true },
    { field: 'startTime', caption: 'From', enableSearch: true },
    { field: 'endTime', caption: 'To', enableSearch: true },
    { field: 'services', caption: 'Services', enableSearch: true },
  ];
  actions: GenericActions<ServiceAppointmentRequest>[] = [
    {
      label: 'History',
      icon: 'bi bi-hourglass',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'history',
    },
    {
      label: 'Edit',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'update',
    },
  ];

  // actions: GenericActions<ServiceAppointmentRequest>[] = [
  //   {
  //     label: ServiceAppointmentStatus[ServiceAppointmentStatus.Approved],
  //     icon: 'bi bi-hand-thumbs-up',
  //     class: 'btn btn-sm btn-outline-primary flex-fill',
  //     eventName: ServiceAppointmentStatus.Approved.toString(),
  //   },
  //   {
  //     label: ServiceAppointmentStatus[ServiceAppointmentStatus.Rejected],
  //     icon: 'bi bi-hand-thumbs-down',
  //     class: 'btn btn-sm btn-outline-danger flex-fill',
  //     eventName: ServiceAppointmentStatus.Rejected.toString(),
  //   },
  // ];
  data: ServiceAppointmentRequest[] = [];
  selectedData: ServiceAppointmentRequest = {
    name: '',
    branch: '',
    notes: '',
    onDated: '',
    requestedOn: '',
    startTime: '',
    endTime: '',
    status: '',
    numberPlate: '',
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  handleAction(event: { action: string; item: ServiceAppointmentRequest }) {
    this.loadHistory(event.item.id!);

    // const oldStatus: string = String(
    //   ServiceAppointmentStatus[
    //     event.action as keyof typeof ServiceAppointmentStatus
    //   ]
    // );
    // const newStatus: string =
    //   ServiceAppointmentStatus[
    //     Number(
    //       ServiceAppointmentStatus[
    //         event.item.status as keyof typeof ServiceAppointmentStatus
    //       ]
    //     )
    //   ];
    // if (oldStatus === newStatus) {
    //   this.toastr.info(`Status is already ${oldStatus}.`);
    // } else {
    //   this.updateStatus(
    //     event.item.id!,
    //     ServiceAppointmentStatus[
    //       event.action as keyof typeof ServiceAppointmentStatus
    //     ]
    //   );
    // }
  }

  onDelete(id: number) {}
  onAddNew() {
    this.selectedData = {
      name: '',
      branch: '',
      notes: '',
      onDated: '',
      requestedOn: '',
      startTime: '',
      endTime: '',
      status: '',
      numberPlate: '',
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    let query: string = '';
    if (this.defaultValues) {
      let df = this.defaultValues.find((f) => f.key == 'branchId');
      if (df) {
        df.value = this.branchService.currentBranch.toString();
      }

      query = this.defaultValues
        .map(
          (p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`
        )
        .join('&');
    }
    this.apiService
      .getAll(
        query == ''
          ? `${this.typeName}/byadmin`
          : `${this.typeName}/byadmin?${query}`
      )
      .subscribe({
        next: (res) => {
          const data = res.data;
          // data.forEach((d) => {
          //   if (d.status == 'Pending') {
          //     d.actions = [
          //       {
          //         label:
          //           ServiceAppointmentStatus[ServiceAppointmentStatus.Approved],
          //         icon: 'bi bi-hand-thumbs-up',
          //         class: 'btn btn-sm btn-outline-primary flex-fill',
          //         eventName: ServiceAppointmentStatus.Approved.toString(),
          //       },
          //       {
          //         label:
          //           ServiceAppointmentStatus[ServiceAppointmentStatus.Rejected],
          //         icon: 'bi bi-hand-thumbs-down',
          //         class: 'btn btn-sm btn-outline-danger flex-fill',
          //         eventName: ServiceAppointmentStatus.Rejected.toString(),
          //       },
          //     ];
          //   } else {
          //     d.actions = [];
          //   }
          // });
          this.data = data;
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }
  saveData(data: ServiceAppointmentRequest) {
    this.updateStatus(data.id!, data.statusId!, data.notes);
  }
  updateStatus(id: number, status: ServiceAppointmentStatus, notes: string) {
    this.apiService
      .updateStatus<ApiResponse<ServiceAppointmentRequest>>(
        `${this.typeName}/status?id=${id}&status=${status}&notes=${notes}`
      )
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
  loadAlStatuses() {
    this.apiService.getAllStatuses().subscribe({
      next: (res) => {
        this.statuses = res.data;
        this.filters[
          this.filters.findIndex((item) => item['key'] === 'statusId')
        ].options = this.statuses;
        this.defaultValues = [
          { key: 'statusId', value: '0' },
          { key: 'branchId', value: '0' },
        ];
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadHistory(id: number) {
    this.apiService.getHistory(id).subscribe({
      next: (res) => {
        this.ViewModel = (res as any).data;

        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
  onFiltered(filtered: { key: string; value: string }[]) {
    filtered.forEach((f: { key: string; value: string }) => {
      let filteredValue = this.defaultValues?.find((df) => df.key == f.key);
      if (filteredValue) {
        filteredValue.value = f.value;
      }
    });
    this.loadData();
  }
  OnCencelDeatil() {
    $('#detailDataModal').modal('hide');
  }
}
