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
import { DashboardCover } from '../DashboardCover.model';

@Component({
  selector: 'app-DashboardCover-form',
  imports: [GenericFormComponent],
  templateUrl: './DashboardCover-form.component.html',
  styleUrl: './DashboardCover-form.component.css',
})
export class DashboardCoverFormComponent
  implements GenericFormConfig<DashboardCover>, OnChanges
{
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'images')
      ].options = this.entity?.images;
    }
  }

  @Output() onSave = new EventEmitter<DashboardCover>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: DashboardCover; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<DashboardCover>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Title', type: 'text', required: true },
    {
      key: 'images',
      label: 'Images',
      type: 'fileupload',
      options: [],
    },
  ];
  handleSave(model: DashboardCover) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
