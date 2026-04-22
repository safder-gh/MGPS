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
import { FormField } from '../../../core/shared/form-field.model';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { Base } from '../../../core/shared/base.model';
import { AuthService } from '../../../core/services/auth.service';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { CityService } from '../../Cities/city.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../users/user.model';

@Component({
  selector: 'app-customer-form',
  imports: [GenericFormComponent],
  templateUrl: './customer-form.component.html',
  styleUrl: './customer-form.component.css',
})
export class CustomerFormComponent
  implements GenericFormConfig<User>, OnChanges
{
  constructor(private cityService: CityService, private toastr: ToastrService) {
    this.loadCities();
  }
  arrayToNames = new ArrayToPropertyPipe();
  ngOnChanges(changes: SimpleChanges): void {}

  auth: AuthService = inject(AuthService);
  @Output() onSave = new EventEmitter<User>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Partial<User>; // for edit mode

  cities: Base[] = [];

  fields: FormField<User>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'name',
      label: 'User Name',
      type: 'text',
      required: true,
      readOnly: true,
    },
    {
      key: 'userFriendlyName',
      label: 'Display Name',
      type: 'text',
      required: true,
    },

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
    this.onSave.emit(model);
  }

  handleCancel() {
    this.onCancel.emit();
  }
  onRoleChange(id: any) {}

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
