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
import { PointEnquiry } from '../Point-Enquiry.model';
import { PointsServices } from '../Points.service';
import { PointResult } from '../PointResults.model';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-PointEarn-form',
  imports: [GenericFormComponent],
  templateUrl: './Point-Redeem.component.html',
  styleUrl: './Point-Redeem.component.css',
})
export class PointRedeemFormComponent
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
  totalPoints: number = 0;
  caption: string = 'Check';

  fields: FormField<PointEnquiry>[] = [
    {
      key: 'vehicleNumber',
      label: 'Vehicle Number',
      type: 'text',
      required: true,
    },
    {
      key: 'totalPoints',
      label: 'Total Points',
      type: 'text',
      readOnly: true,
    },
    {
      key: 'invoiceNumber',
      label: 'Invoice Number',
      type: 'text',
      readOnly: true,
    },
  ];
  handleSave(model: PointEnquiry) {
    if (this.caption == 'Check') {
      if (model.vehicleNumber == '') {
        this.toastr.error('Vehicle Number required .');
      } else {
        const query = `vehicleNumber=${model.vehicleNumber}`;
        this.apiService.getpoints<ApiResponse<PointResult>>(query).subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              let data = res.data as any;
              this.totalPoints = data.card.totalPoints;
              if (this.totalPoints > 0) {
                this.caption = 'Redeem';
                model.totalPoints = this.totalPoints;
                this.entity = model;
                this.fields = [
                  {
                    key: 'vehicleNumber',
                    label: 'Vehicle Number',
                    type: 'text',
                    required: true,
                    readOnly: true,
                  },
                  {
                    key: 'totalPoints',
                    label: 'Total Points',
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
              } else {
                this.toastr.error('No Points Available for Redeem.');
              }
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
    } else {
      if (
        model.vehicleNumber == '' ||
        model.invoiceNumber == '' ||
        model.totalPoints <= 0 ||
        model.totalPoints > this.totalPoints
      ) {
        this.toastr.error(
          "Vehicle Number required and total points can'n be less then or equal to zero and can greater then " +
            this.totalPoints
        );
      }
      {
        const query = `InvoiceNumber=${model.invoiceNumber}&VehicleNumber=${model.vehicleNumber}&TotalPoints=${model.totalPoints}`;
        this.apiService.redeem<ApiResponse<PointResult>>(query).subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              this.caption = 'Check';
              model.totalPoints = 0;
              model.invoiceNumber = '';
              model.vehicleNumber = '';
              this.entity = model;
              this.fields = [
                {
                  key: 'vehicleNumber',
                  label: 'Vehicle Number',
                  type: 'text',
                  required: true,
                },
                {
                  key: 'totalPoints',
                  label: 'Total Points',
                  type: 'text',
                  readOnly: true,
                },
                {
                  key: 'invoiceNumber',
                  label: 'Invoice Number',
                  type: 'text',
                  readOnly: true,
                },
              ];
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
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
