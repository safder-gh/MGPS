import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {} from '@angular/forms';
import { Holiday } from '../holiday.model';
import { GenericCalendarComponent } from '../../../core/shared/generic-calendar/generic-calendar.component';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { HolidayCalenderFormComponent } from '../holiday-calender-form/holiday-calender-form.component';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { HoliService } from '../Holiday.service';
import { ToastrService } from 'ngx-toastr';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';
declare var $: any;
@Component({
  selector: 'app-holiday-calendar',
  templateUrl: './holiday-calendar.component.html',
  styleUrl: './holiday-calendar.component.css',
  imports: [
    CommonModule,
    GenericCalendarComponent,
    ModalComponent,
    HolidayCalenderFormComponent,
  ],
})
export class HolidayCalendarComponent
  implements GenericListConfig<Holiday>, OnInit
{
  title: string = 'Holiday Calender';
  onDateSelected(date: Date) {
    const found = this.data.find((h) => {
      return (
        new Date(h.onDated).toLocaleDateString() ===
          new Date(date).toLocaleDateString() ||
        (new Date(h.onDated).getDate() === new Date(date).getDate() &&
          new Date(h.onDated).getMonth() === new Date(date).getMonth() &&
          h.isRecurring === true)
      );
    });
    if (found) {
      found.onDated = date;
      this.selectedData = found;
      $('#editDataModal').modal('show');
    } else if (date > new Date()) {
      this.selectedData = {
        name: '',
        onDated: date,
        description: '',
        isGlobal: false,
        isRecurring: false,
      } as const;
      $('#editDataModal').modal('show');
    }
  }

  constructor(private apiService: HoliService, private toastr: ToastrService) {}
  typeName: string = 'holiday';
  columns: ColumnDef<Holiday>[] = [];
  data: Holiday[] = [];
  selectedData: Holiday = {
    name: '',
    onDated: new Date(),
    description: '',
    isGlobal: false,
    isRecurring: false,
  } as const;
  onEdit(id: number) {}
  onDelete(id: number) {}
  onAddNew() {}
  onCancel() {}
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
  saveData(data: Holiday) {
    if (!data.id) {
      this.apiService
        .post<ApiResponse<Holiday>>(`${this.typeName}`, data)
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
        .update<ApiResponse<Holiday>>(this.typeName, data.id!, data)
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
  ngOnInit(): void {
    this.loadData();
  }
}
