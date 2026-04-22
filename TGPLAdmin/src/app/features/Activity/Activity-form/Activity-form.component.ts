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
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { Activity } from '../Activity.model';

@Component({
  selector: 'app-Activity-form',
  imports: [GenericFormComponent],
  templateUrl: './Activity-form.component.html',
  styleUrl: './Activity-form.component.css',
})
export class ActivityFormComponent
  implements GenericFormConfig<Activity>, OnChanges
{
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Activity>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Activity; // for edit mode

  fields: FormField<Activity>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
  ];
  handleSave(model: Activity) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
