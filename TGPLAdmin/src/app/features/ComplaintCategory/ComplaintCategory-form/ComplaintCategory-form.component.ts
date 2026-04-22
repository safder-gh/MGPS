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
import { RouteService } from '../../routes/route.service';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { UserService } from '../../users/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { ComplaintCategory } from '../ComplaintCategory.model';
@Component({
  selector: 'app-ComplaintCategory-form',
  imports: [GenericFormComponent],
  templateUrl: './ComplaintCategory-form.component.html',
  styleUrl: './ComplaintCategory-form.component.css',
})
export class ComplaintCategoryFormComponent
  implements GenericFormConfig<ComplaintCategory>, OnChanges
{
  selectedRouteIds: any;
  selectedUsersIds: any;
  routes: any;
  users: any;

  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  @ViewChild('genericRouteList')
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<ComplaintCategory>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: ComplaintCategory; // for edit mode

  fields: FormField<ComplaintCategory>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
  ];
  handleSave(model: ComplaintCategory) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
