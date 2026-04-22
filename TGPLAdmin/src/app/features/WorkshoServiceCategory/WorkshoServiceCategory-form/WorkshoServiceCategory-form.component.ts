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
import { WorkshoServiceCategory } from '../WorkshoServiceCategory.model';
@Component({
  selector: 'app-WorkshoServiceCategory-form',
  imports: [GenericFormComponent],
  templateUrl: './WorkshoServiceCategory-form.component.html',
  styleUrl: './WorkshoServiceCategory-form.component.css',
})
export class WorkshoServiceCategoryFormComponent
  implements GenericFormConfig<WorkshoServiceCategory>, OnChanges
{
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<WorkshoServiceCategory>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: WorkshoServiceCategory; // for edit mode

  fields: FormField<WorkshoServiceCategory>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
  ];
  handleSave(model: WorkshoServiceCategory) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
