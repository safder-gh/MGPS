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
import { Base } from '../../../core/shared/base.model';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { StaticContent } from '../StaticContent.model';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-StaticContent-form',
  imports: [GenericFormComponent],
  templateUrl: './StaticContent-form.component.html',
  styleUrl: './StaticContent-form.component.css',
})
export class StaticContentFormComponent
  implements GenericFormConfig<StaticContent>, OnChanges
{
  constructor(private toastr: ToastrService) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<StaticContent>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: StaticContent; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<StaticContent>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'page', label: 'Page', type: 'text', required: true },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'source', label: 'Source', type: 'richtextbox', required: true },
    { key: 'startDate', label: 'Start Date', type: 'date' },
    { key: 'endDate', label: 'End Date', type: 'date' },
  ];
  handleSave(model: StaticContent) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
