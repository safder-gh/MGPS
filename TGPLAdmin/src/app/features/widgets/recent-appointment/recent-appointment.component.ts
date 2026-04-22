import { Component } from '@angular/core';
import { GenericWidgetTableComponent } from '../../../core/shared/generic-widget-table/generic-widget-table.component';
import { ColumnDef } from '../../../core/shared/columns.model';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { ServiceAppointmentRequestsService } from '../../ServiceAppointmentRequest/ServiceAppointmentRequests.service';
import { ServiceAppointmentRequest } from '../../ServiceAppointmentRequest/ServiceAppointmentRequest.model';

interface User {
  Ref: string;
  EnquiryType: string;
  Status: string;
  Query: string;
}

@Component({
  selector: 'app-recent-appointment',
  imports: [GenericWidgetTableComponent],
  templateUrl: './recent-appointment.component.html',
  styleUrl: './recent-appointment.component.css',
})
export class RecentAppointmentComponent {
  title = 'Recent Appoinement';

  data: any;
  typeName: string = 'ServiceAppointmentRequest';
  readonly columns: ColumnDef<ServiceAppointmentRequest>[] = [
    { field: 'documentNumber', caption: 'Ref#', enableSearch: true },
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
    { field: 'branch', caption: 'Branch', enableSearch: true },
    { field: 'status', caption: 'Status', enableSearch: true },
  ];

  constructor(
    private apiService: ServiceAppointmentRequestsService,
    private toastr: ToastrService
  ) {
    this.loadData();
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
}
