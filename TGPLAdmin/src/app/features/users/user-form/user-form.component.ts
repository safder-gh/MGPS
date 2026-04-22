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
import { User } from '../user.model';
import { FormField } from '../../../core/shared/form-field.model';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { Base } from '../../../core/shared/base.model';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../roles/role.model';
import { Branch } from '../../branches/branch.model';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { CityService } from '../../Cities/city.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { RolesService } from '../../roles/roles.service';
import { BranchService } from '../../branches/branch.service';

@Component({
  selector: 'app-user-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.css',
})
export class UserFormComponent implements GenericFormConfig<User>, OnChanges {
  constructor(
    private branchService: BranchService,
    private cityService: CityService,
    private toastr: ToastrService,
    private apiService: RolesService
  ) {
    this.loadRoles();
    this.loadBranches();
    this.loadCities();
  }
  arrayToNames = new ArrayToPropertyPipe();
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedRoleIds = this.entity?.roles
        ? this.arrayToNames
            .transform(this.entity.roles, 'id')
            .split(',')
            .map((x) => Number(x.trim()))
        : [];

      this.selectedBranchesIds = this.entity?.branches
        ? this.arrayToNames
            .transform(this.entity.branches, 'id')
            .split(',')
            .map((x) => Number(x.trim()))
        : [];
    }
  }
  @ViewChild('genericRoles') genericRoles!: GenericSelectionListComponent<Role>;
  @ViewChild('genericBranches')
  genericBranches!: GenericSelectionListComponent<Branch>;
  auth: AuthService = inject(AuthService);
  @Output() onSave = new EventEmitter<User>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Partial<User>; // for edit mode
  selectedBranchesIds: number[] = [];
  selectedRoleIds: number[] = [];
  roles: Base[] = [];
  branches: Base[] = [];
  cities: Base[] = [];

  fields: FormField<User>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'User Name', type: 'text', required: true },
    {
      key: 'userFriendlyName',
      label: 'Display Name',
      type: 'text',
      required: true,
    },
    { key: 'email', label: 'Email Address', type: 'email', required: true },
    { key: 'address', label: 'Address', type: 'text', required: true },
    {
      key: 'cityId',
      label: 'City',
      type: 'select',
      options: this.cities,
      required: true,
    },
  ];
  handleSave(model: User) {
    model.branches = this.genericBranches.getSelectedIds();
    model.roles = this.genericRoles.getSelectedIds();
    this.onSave.emit(model);
  }

  handleCancel() {
    this.onCancel.emit();
  }
  onRoleChange(id: any) {}
  loadRoles() {
    this.apiService.getByUserId(this.auth.user?.id!).subscribe({
      next: (res) => {
        this.roles = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadBranches() {
    this.branchService.getAll('branch').subscribe({
      next: (res) => {
        this.branches = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadCities() {
    this.cityService.getAll('city').subscribe({
      next: (res) => {
        this.cities = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'cityId')
        ].options = this.cities;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
