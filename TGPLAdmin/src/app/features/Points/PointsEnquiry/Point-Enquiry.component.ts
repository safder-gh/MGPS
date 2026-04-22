import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { ToastrService } from 'ngx-toastr';
import { PointsServices } from '../Points.service';
import { PointResult } from '../PointResults.model';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { GenericViewComponent } from '../../../core/shared/generic-view/generic-view.component';
import { PointEnquiry } from '../Point-Enquiry.model';
declare var $: any;
@Component({
  selector: 'app-PointEnquiry-form',
  imports: [GenericFormComponent, ModalComponent, GenericViewComponent],
  templateUrl: './Point-Enquiry.component.html',
  styleUrl: './Point-Enquiry.component.css',
})
export class PointEnquiryFormComponent
  implements GenericFormConfig<PointEnquiry>, OnChanges
{
  constructor(
    private apiService: PointsServices,
    private toastr: ToastrService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {}

  @Output() onSave = new EventEmitter<PointEnquiry>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: PointEnquiry; // for edit mode
  title: string = 'Points Enquiry';
  query: string = '';
  ViewFields: FormField<any>[] = [
    { key: 'cuscode', label: 'Customer Code', type: 'text' },
    { key: 'laborPoints', label: 'Labor Points', type: 'text' },
    { key: 'partPoints', label: 'Part Points', type: 'text' },
    { key: 'lubPartPoints', label: 'Lub PartPoints', type: 'text' },
    { key: 'totalPoints', label: 'Total Points', type: 'text' },
    { key: 'invoiceNo', label: 'Invoice No', type: 'text' },
    { key: 'jobCardType', label: 'Job Type', type: 'text' },
    { key: 'invoiceAmount', label: 'Invoice Amount', type: 'text' },
    // { key: 'status: ', label: 'Status: ', type: 'text' },
    { key: 'invoiceDate', label: 'Invoice Date', type: 'text' },
    // { key: 'cardId', label: 'Card Id', type: 'text' },
    // { key: 'embossLine', label: 'EmbossLine', type: 'text' },
    { key: 'firstName', label: 'First Name', type: 'text' },
    { key: 'middleName', label: 'Middle Name', type: 'text' },
    { key: 'lastName', label: 'Last Name', type: 'text' },
    { key: 'vehicleNumber', label: 'Registeration', type: 'text' },
    { key: 'chasisNo', label: 'Chasis No', type: 'text' },
    { key: 'engineNo', label: 'Engine No', type: 'text' },
    { key: 'mobileNumber', label: 'Mobile', type: 'text' },
  ];
  ViewModel: any = undefined;
  fields: FormField<PointEnquiry>[] = [
    {
      key: 'vehicleNumber',
      label: 'Vehicle Number',
      type: 'text',
      required: true,
    },
    {
      key: 'invoiceNumber',
      label: 'Invoice Number',
      type: 'text',
      required: true,
    },
  ];
  handleSave(model: PointEnquiry) {
    if (model.invoiceNumber == '' || model.vehicleNumber == '') {
      this.toastr.error('Vehicle Number and Invoice Number required.');
    } else {
      this.query = `invoiceNumber=${model.invoiceNumber}&vehicleNumber=${model.vehicleNumber}`;
      this.apiService.enquiry<ApiResponse<PointResult>>(this.query).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            this.ViewModel = res.data;
            $('#detailDataModal').modal('show');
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
  }
  handleCancel() {
    this.onCancel.emit();
  }
  OnCencelDeatil() {
    $('#detailDataModal').modal('hide');
  }
  OnEarning() {
    $('#detailDataModal').modal('hide');
    this.apiService.earn<ApiResponse<PointResult>>(this.query).subscribe({
      next: (res) => {
        if (res.responseStatus == 0) {
          this.toastr.error(res.message);
        } else {
          this.toastr.success(res.message);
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
}
