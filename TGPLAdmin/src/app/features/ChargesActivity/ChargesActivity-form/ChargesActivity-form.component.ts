import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { ChargesActivity } from '../ChargesActivity.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivitysService } from '../../Activity/Activitys.service';
import { ChargessService } from '../../Charges/Chargess.service';
@Component({
  selector: 'app-ChargesActivity-form',
  imports: [GenericFormComponent],
  templateUrl: './ChargesActivity-form.component.html',
  styleUrl: './ChargesActivity-form.component.css',
})
export class ChargesActivityFormComponent implements GenericFormConfig<ChargesActivity>, OnChanges {
  constructor(
    private toastr: ToastrService,
    private activitysService: ActivitysService,
    private chargessService: ChargessService
  ) {
    this.loadActivity();
    this.loadCharges();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<ChargesActivity>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: ChargesActivity; // for edit mode
  activities: Base[] = [];
  charges: Base[] = [];
  fields: FormField<ChargesActivity>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'activityId', label: 'Activity', type: 'select', options:[], required: true },
   { key: 'chargeId', label: 'Charges', type: 'select', options:[], required: true },
  ];
  handleSave(model: ChargesActivity) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadActivity() {
    this.activitysService.getAll('Activity').subscribe({
      next: (res) => {
        this.activities = res.data;
        const activityFieldIndex = this.fields.findIndex(
          (field) => field.key === 'activityId'
        );
        if (activityFieldIndex !== -1) {
          this.fields[activityFieldIndex].options = this.activities;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadCharges() {
    this.chargessService.getAll('Charges').subscribe({
      next: (res) => {
        this.charges = res.data;
        const chargesFieldIndex = this.fields.findIndex(
          (field) => field.key === 'chargeId'
        );
        if (chargesFieldIndex !== -1) {
          this.fields[chargesFieldIndex].options = this.charges;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}