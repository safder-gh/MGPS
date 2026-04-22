import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { ToastrService } from 'ngx-toastr';
import { PointEnquiry } from '../Point-Enquiry.model';
import { PointsServices } from '../Points.service';
import { PointResult } from '../PointResults.model';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import {
  ExcelCsvUploaderComponent,
  FieldRule,
} from '../../../core/shared/excel-csv-uploader/excel-csv-uploader.component';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
declare var $: any;
@Component({
  selector: 'app-BulkPointRedeem-form',
  imports: [ModalComponent, ExcelCsvUploaderComponent],
  templateUrl: './BulkPoint-Redeem.component.html',
  styleUrl: './BulkPoint-Redeem.component.css',
})
export class BulkPointRedeemFormComponent implements OnChanges {
  constructor(
    private apiService: PointsServices,
    private toastr: ToastrService,
  ) {}
  ngOnChanges(changes: SimpleChanges): void {}

  title: string = 'Bulk Redeem';
  uploadRules: FieldRule[] = [
    {
      name: 'VehicleNumber',
      dataType: 'string',
      required: true,
    },
    {
      name: 'InvoiceNumber',
      dataType: 'string',
      required: true,
    },
    {
      name: 'TotalPoints',
      dataType: 'number',
      required: true,
    },
  ];

  openUpload() {
    //this.uploadRules = [...this.uploadRules];
    $('#uploadDataModal').modal('show');
  }
  onDataImported(list: any[]) {
    this.apiService.bulkredeem<ApiResponse<any>>(list).subscribe({
      next: (res) => {
        if (res.responseStatus == 0) {
          this.toastr.error(res.message);
        } else {
          var responses = res.data as ApiResponse<any>[];
          responses.forEach((response) => {
            if (response.responseStatus == 0) {
              this.toastr.error(response.message);
            } else {
              this.toastr.success(response.message);
            }
          });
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
