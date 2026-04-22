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
import { loyaltygroup } from '../loyaltygroup.model';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-loyaltygroup-form',
  imports: [GenericFormComponent],
  templateUrl: './loyaltygroup-form.component.html',
  styleUrl: './loyaltygroup-form.component.css',
})
export class loyaltygroupFormComponent
  implements GenericFormConfig<loyaltygroup>, OnChanges
{
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {}

  @Output() onSave = new EventEmitter<loyaltygroup>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: loyaltygroup; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<loyaltygroup>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'groupName',
      label: 'Name',
      type: 'text',
      required: true,
      readOnly: true,
    },
    { key: 'groupValue', label: 'Value', type: 'text' },
    { key: 'effectiveDate', label: 'Effective Date', type: 'date' },
  ];
  handleSave(model: loyaltygroup) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
