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
import { User } from '../../../core/shared/user.model';
import { PartCategory } from '../PartCategory.model';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-PartCategory-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './PartCategory-form.component.html',
  styleUrl: './PartCategory-form.component.css',
})
export class PartCategoryFormComponent
  implements GenericFormConfig<PartCategory>, OnChanges
{
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService
  ) {
    this.loadUsers();
    this.loadRoutes();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedRouteIds = (
        this.entity?.routes!.filter(
          (id): id is number => id !== undefined && id !== null
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
      this.selectedUsersIds = (
        this.entity?.users!.filter(
          (id): id is number => id !== undefined && id !== null
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
    }
  }
  @ViewChild('genericRouteList')
  genericRouteList!: GenericSelectionListComponent<PartCategory>;
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<PartCategory>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: PartCategory; // for edit mode
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<PartCategory>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
  ];
  handleSave(model: PartCategory) {
    model.routes = this.genericRouteList.getSelectedIds();
    model.users = this.genericUserList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadRoutes() {
    this.routes =
      this.authService.user?.user.routes.map(
        (r): Base => ({
          id: r.id,
          name: r.name,
        })
      ) ?? [];
  }
  loadUsers() {
    this.userService.getAll('user').subscribe({
      next: (res) => {
        this.users = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
