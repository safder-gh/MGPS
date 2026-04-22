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
import { FeedBack } from '../FeedBack.model';
import { FeedbackCategory } from '../Feedback-Category-enum';
import { ComplaintStatus } from '../FeedBack-Status-enum';

@Component({
  selector: 'app-FeedBack-form',
  imports: [GenericFormComponent],
  templateUrl: './FeedBack-form.component.html',
  styleUrl: './FeedBack-form.component.css',
})
export class FeedBackFormComponent
  implements GenericFormConfig<FeedBack>, OnChanges
{
  constructor() {}

  @Output() onSave = new EventEmitter<FeedBack>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: FeedBack;

  fields: FormField<FeedBack>[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity'] && this.entity) {
      this.fields = this.entity?.id
        ? this.getEditFields()
        : this.getAddFields();
    }
  }

  getAddFields(): FormField<FeedBack>[] {
    return [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'cellNumber', label: 'Cell Number', type: 'text' },
      { key: 'appVersion', label: 'App Version', type: 'text' },
      { key: 'device', label: 'Device', type: 'text' },
      { key: 'platform', label: 'Platform', type: 'text' },
      { key: 'comments', label: 'Comments', type: 'text', required: true },
      { key: 'rating', label: 'Rating', type: 'number', required: true },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        required: true,
        options: Object.keys(FeedbackCategory)
          .filter((k) => isNaN(Number(k)))
          .map((key) => ({
            name: key,
            id: FeedbackCategory[key as keyof typeof FeedbackCategory],
          })),
      },
      { key: 'documents', label: 'Documents', type: 'fileupload', options: [] },
    ];
  }

  getEditFields(): FormField<FeedBack>[] {
    return [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'comments', label: 'Comments', type: 'longtext', readOnly: true },
      { key: 'reply', label: 'Reply', type: 'longtext', required: true },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: Object.keys(ComplaintStatus)
          .filter((k) => isNaN(Number(k)))
          .map((key) => ({
            name: key, // "Opened"
            id: ComplaintStatus[key as keyof typeof ComplaintStatus] as number, // 0
          })),
      },
    ];
  }

  handleSave(model: FeedBack) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
