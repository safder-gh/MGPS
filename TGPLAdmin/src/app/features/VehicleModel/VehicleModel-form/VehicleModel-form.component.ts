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
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { User } from '../../users/user.model';
import { VehicleModel } from '../VehicleModel.model';
@Component({
  selector: 'app-VehicleModel-form',
  imports: [GenericFormComponent],
  templateUrl: './VehicleModel-form.component.html',
  styleUrl: './VehicleModel-form.component.css',
})
export class VehicleModelFormComponent
  implements GenericFormConfig<VehicleModel>, OnChanges
{
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {}

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<VehicleModel>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: VehicleModel; // for edit mode
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<VehicleModel>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'year', label: 'Year', type: 'number', required: true },
  ];
  handleSave(model: VehicleModel) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
