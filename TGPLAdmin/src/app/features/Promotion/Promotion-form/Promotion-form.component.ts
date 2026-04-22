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
import { User } from '../../users/user.model';
import { Promotion } from '../Promotion.model';
@Component({
  selector: 'app-Promotion-form',
  imports: [GenericFormComponent],
  templateUrl: './Promotion-form.component.html',
  styleUrl: './Promotion-form.component.css',
})
export class PromotionFormComponent
  implements GenericFormConfig<Promotion>, OnChanges
{
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'images')
      ].options = this.entity?.images;
    }
  }
  @ViewChild('genericRouteList')
  genericRouteList!: GenericSelectionListComponent<Promotion>;
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Promotion>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Promotion; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<Promotion>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Title', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'richtextbox' },
    { key: 'startDate', label: 'Start Date', type: 'date', required: true },
    { key: 'endDate', label: 'End Date', type: 'date', required: true },
    {
      key: 'images',
      label: 'Images',
      type: 'fileupload',
      options: [],
    },
  ];
  handleSave(model: Promotion) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
