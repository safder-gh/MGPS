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
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { RouteService } from '../../routes/route.service';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { UserService } from '../../users/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { PointsSlabDetail } from '../PointsSlabDetail.model';
import { HttpErrorResponse } from '@angular/common/http';
import { PointsSlabMastersService } from '../../PointsSlabMaster/PointsSlabMasters.service';
@Component({
  selector: 'app-PointsSlabDetail-form',
  imports: [GenericFormComponent],
  templateUrl: './PointsSlabDetail-form.component.html',
  styleUrl: './PointsSlabDetail-form.component.css',
})
export class PointsSlabDetailFormComponent
  implements GenericFormConfig<PointsSlabDetail>, OnChanges
{
  constructor(
    private userService: UserService,
    private toastr: ToastrService,
    private pointsSlabMastersService: PointsSlabMastersService,
  ) {
    this.loadPointsSlabMaster();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  @Output() onSave = new EventEmitter<PointsSlabDetail>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: PointsSlabDetail;
  pointsslabmasters: Base[] = [];
  fields: FormField<PointsSlabDetail>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'masterId',
      label: 'Master',
      type: 'select',
      options: [],
      required: true,
    },
    { key: 'minValue', label: 'Min Value', type: 'number', readOnly: true },
    { key: 'maxValue', label: 'Max Value', type: 'number', readOnly: true },
    {
      key: 'pointsFactor',
      label: 'Points Factor',
      type: 'number',
      required: true,
    },
    {
      key: 'coinsFactor',
      label: 'Coins Factor',
      type: 'number',
      required: true,
    },
    {
      key: 'spendingValueForPoints',
      label: 'Spending Points',
      type: 'number',
      required: true,
    },
    {
      key: 'spendingValueForCoins',
      label: 'Spending Coins',
      type: 'number',
      required: true,
    },
  ];
  handleSave(model: PointsSlabDetail) {
    const maxValueAny = model.maxValue as any;
    if (
      model.maxValue === 0 ||
      model.maxValue === undefined ||
      model.maxValue === null
    ) {
      model.maxValue = null;
    } else if (typeof maxValueAny === 'string') {
      const trimmed = maxValueAny.trim();
      if (trimmed === '') {
        model.maxValue = null;
      } else {
        const numValue = Number(trimmed);
        model.maxValue = isNaN(numValue) ? null : numValue;
      }
    }
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }

  loadPointsSlabMaster() {
    this.pointsSlabMastersService.getAll('PointsSlabMaster').subscribe({
      next: (res) => {
        this.pointsslabmasters = res.data;
        const pointsSlabMastersFieldIndex = this.fields.findIndex(
          (item) => item['key'] === 'masterId',
        );
        if (pointsSlabMastersFieldIndex !== -1) {
          this.fields[pointsSlabMastersFieldIndex].options =
            this.pointsslabmasters;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
