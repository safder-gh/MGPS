import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { Base } from '../../../core/shared/base.model';
import { FormField } from '../../../core/shared/form-field.model';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { membership } from '../membership.model';

@Component({
  selector: 'app-membership-form',
  imports: [GenericFormComponent],
  templateUrl: './membership-form.component.html',
  styleUrl: './membership-form.component.css',
})
export class membershipFormComponent
  implements GenericFormConfig<membership>, OnChanges
{
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<membership>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: membership; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];

  fields: FormField<membership>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'minValue', label: 'Min Value', type: 'number', readOnly: true },
    { key: 'maxValue', label: 'Max Value', type: 'number' },
    // { key: 'amountFactor', label: 'Amount Factor', type: 'number' },
  ];

  handleSave(model: membership) {
    console.log(JSON.stringify(model));
    if (model.maxValue == 0) {
      model.maxValue = undefined;
    }
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
