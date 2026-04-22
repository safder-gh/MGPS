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
import { FAQs } from '../faqs.model';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-faqs-form',
  imports: [GenericFormComponent],
  templateUrl: './faqs-form.component.html',
  styleUrl: './faqs-form.component.css',
})
export class FAQsFormComponent implements GenericFormConfig<FAQs>, OnChanges {
  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  @Output() onSave = new EventEmitter<FAQs>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: FAQs; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<FAQs>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'question', label: 'Question', required: true, type: 'longtext' },
    { key: 'answer', label: 'Answer', required: true, type: 'longtext' },
    { key: 'orderIndex', label: 'Order', type: 'number' },
  ];
  handleSave(model: FAQs) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
