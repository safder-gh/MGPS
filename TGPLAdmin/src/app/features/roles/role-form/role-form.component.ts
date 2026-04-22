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
import { Role } from '../role.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericWebapiPermissionComponent } from '../../../core/shared/generic-webapi-permission/generic-webapi-permission.component';
import { WebApiPermissions } from '../../../core/shared/generic-webapi-permission/permission.model';

@Component({
  selector: 'app-role-form',
  imports: [
    GenericFormComponent,
    GenericSelectionListComponent,
    GenericWebapiPermissionComponent,
  ],
  templateUrl: './role-form.component.html',
  styleUrl: './role-form.component.css',
})
export class RoleFormComponent implements GenericFormConfig<Role>, OnChanges {
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService,
  ) {
    this.loadUsers();
    this.loadRoutes();
    this.loadPermissions();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedRouteIds = (
        this.entity?.routes!.filter(
          (id): id is number => id !== undefined && id !== null,
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);

      this.selectedUsersIds = (
        this.entity?.users!.filter(
          (id): id is number => id !== undefined && id !== null,
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
      if (this.entity?.id) {
        this.loadPermissionsByRoleId(this.entity!.id!);
      } else {
        this.loadPermissions();
      }
    }
  }
  @ViewChild('genericRouteList')
  genericRouteList!: GenericSelectionListComponent<Role>;
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Role>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Role; // for edit mode
  permissions: WebApiPermissions[] = [];
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<Role>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
  ];
  handleSave(model: Role) {
    model.routes = this.genericRouteList.getSelectedIds();
    model.users = this.genericUserList.getSelectedIds();
    model.permissions = this.permissions
      .filter((p) => p.allowed)
      .map((p) => p.webApiPermissionsId);
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadRoutes() {
    this.routeService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.routes = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadUsers() {
    this.userService.getAll('user').subscribe({
      next: (res) => {
        this.users = res.data;
      },
      error: (err) => {
        this.toastr.error(err.message);
      },
    });
  }
  loadPermissions() {
    this.routeService.getAllWebApiPermissions().subscribe({
      next: (res) => {
        this.permissions = res.data;
      },
      error: (err) => {
        this.toastr.error(err.message);
      },
    });
  }
  loadPermissionsByRoleId(roleId: number) {
    this.routeService.getAllWebApiPermissionsByRoleId(roleId).subscribe({
      next: (res) => {
        this.permissions = res.data;
      },
      error: (err) => {
        this.toastr.error(err.message);
      },
    });
  }
}
