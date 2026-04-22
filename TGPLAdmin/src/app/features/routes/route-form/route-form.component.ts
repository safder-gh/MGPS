import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { Route } from '../route.model';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { ToastrService } from 'ngx-toastr';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { AuthService } from '../../../core/services/auth.service';
import { RouteService } from '../route.service';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { HttpErrorResponse } from '@angular/common/http';
import { RolesService } from '../../roles/roles.service';

@Component({
  selector: 'app-route-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './route-form.component.html',
  styleUrl: './route-form.component.css',
})
export class RouteFormComponent implements GenericFormConfig<Route>, OnChanges {
  auth: AuthService = inject(AuthService);
  route: RouteService = inject(RouteService);
  arrayToNames = new ArrayToPropertyPipe();
  @ViewChild('genericList') genericList!: GenericSelectionListComponent<Route>;
  constructor(private apiService: RolesService, private toastr: ToastrService) {
    this.loadRoles();
    this.loadParents();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.filteredParentPaths = this.parentPaths.filter((p) => {
        return p.id != this.entity?.id;
      });
      this.fields[
        this.fields.findIndex((item) => item['key'] === 'parentId')
      ].options = this.filteredParentPaths;
      this.selectedRouteIds = this.entity?.roles
        ? this.arrayToNames
            .transform(this.entity.roles, 'id')
            .split(',')
            .map((x) => Number(x.trim()))
        : [];
    }
  }
  @Output() onSelectionChange = new EventEmitter<number[]>();
  @Output() onSave = new EventEmitter<Route>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Partial<Route>; // for edit mode
  roles: Base[] = [];
  selectedRouteIds: number[] = [];
  parentPaths: Base[] = [];
  filteredParentPaths: Base[] = [];
  loadRoles() {
    // this.roles = this.auth.user!.user.roles;
    this.apiService.getByUserId(this.auth.user?.id!).subscribe({
      next: (res) => {
        this.roles = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadParents() {
    this.route.getAll('route').subscribe({
      next: (res) => {
        this.parentPaths = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'parentId')
        ].options = this.parentPaths;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  fields: FormField<Route, Base>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Route Name', type: 'text', required: true },
    { key: 'icon', label: 'Icon', type: 'text', required: true },
    { key: 'badges', label: 'Badges', type: 'text' },
    { key: 'path', label: 'Route Path', type: 'text', required: true },
    { key: 'orderIndex', label: 'Order', type: 'number', required: true },
    {
      key: 'parentId',
      label: 'Parent Path',
      type: 'select',
      options: this.filteredParentPaths,
    },
  ];

  handleSave(model: Route) {
    model.roles = this.genericList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
