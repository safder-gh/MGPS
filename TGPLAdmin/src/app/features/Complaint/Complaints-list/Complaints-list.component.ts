import { Component, inject, OnInit } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ComplaintsService } from '../Complaints.service';
import { ToastrService } from 'ngx-toastr';
import { ComplaintFormComponent } from '../Complaint-form/Complaint-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Complaint } from '../Complaint.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { BranchService } from '../../branches/branch.service';
import { GenericViewComponent } from '../../../core/shared/generic-view/generic-view.component';
declare var $: any;
@Component({
  selector: 'app-Complaints-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ComplaintFormComponent,
    GenericViewComponent,
  ],
  templateUrl: './Complaints-list.component.html',
  styleUrl: './Complaints-list.component.css',
})
export class ComplaintsListComponent
  implements OnInit, GenericListConfig<Complaint>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);

  constructor(
    private apiService: ComplaintsService,
    private toastr: ToastrService,
    private branchService: BranchService
  ) {}
  ngOnInit(): void {
    this.loadAlStatuses();
    this.loadData();
    this.branchService.branchChangeSubject.subscribe((res) => {
      this.branchService.currentBranch = res;
      this.loadData();
    });
  }
  ViewFields: FormField<any>[] = [];
  ViewModel: any;
  typeName: string = 'Complaint';
  title: string = 'Complaints';
  defaultValues: { key: string; value: string }[] | undefined = [
    { key: 'statusId', value: '0' },
    { key: 'branchId', value: '0' },
  ];
  statuses: Base[] = [];
  filters: FormField<Base>[] = [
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
  columns: ColumnDef<Complaint>[] = [
    { field: 'ticket', caption: 'Ticket', enableSearch: true },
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
    { field: 'description', caption: 'Description', enableSearch: true },
    { field: 'category', caption: 'Category', enableSearch: true },
    { field: 'status', caption: 'Status', enableSearch: true },
    { field: 'complaintOn', caption: 'Complaint On', enableSearch: true },
  ];
  actions: GenericActions<Complaint>[] = [
    {
      label: 'Forword To',
      icon: 'bi bi-send',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'forwordto',
    },
    {
      label: 'Update',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'update',
    },
    {
      label: 'History',
      icon: 'bi bi-hourglass',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'history',
    },
  ];
  data: Complaint[] = [];
  selectedData: Complaint = {
    name: '',
    description: '',
    ticket: '',
    statusId: 0,
    status: '',
    branch: '',
    branchId: 0,
    category: '',
    categoryId: 0,
    vehicle: '',
    vehicleId: 0,
    complaintOn: new Date(),
    addedOn: '',
    users: [],
    routes: [],
  } as const;
  handleAction(event: { action: string; item: Complaint }) {
    if (event.action == 'forwordto') {
      this.onForword(event.item.id!);
    } else if (event.action == 'update') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'history') {
      this.loadHistory(event.item.id!);
    }
  }
  onForword(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];

    $('#editDataModal').modal('show');
  }
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];

    $('#editStatusModal').modal('show');
  }
  onDelete(id: number) {}
  onAddNew() {
    this.selectedData = {
      name: '',
      description: '',
      ticket: '',
      statusId: 0,
      status: '',
      branch: '',
      branchId: 0,
      category: '',
      categoryId: 0,
      vehicle: '',
      vehicleId: 0,
      complaintOn: new Date(),
      addedOn: '',
      users: [],
      routes: [],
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
      .getAll(query == '' ? this.typeName : `${this.typeName}?${query}`)
      .subscribe({
        next: (res) => {
          this.data = res.data;
        },
        error: (err) => {
          this.toastr.error(err.message);
        },
      });
  }
  loadHistory(id: number) {
    this.ViewFields = [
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
  saveData(data: Complaint) {
    this.apiService
      .updateByAdmin<ApiResponse<Complaint>>(data.id!, data!)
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
  saveStatusData(data: Complaint) {
    this.apiService
      .updateByAdmin<ApiResponse<Complaint>>(data.id!, data!)
      .subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#editStatusModal').modal('hide');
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
  onCancel() {
    $('#editDataModal').modal('hide');
  }
  onStatusCancel() {
    $('#editStatusModal').modal('hide');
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
