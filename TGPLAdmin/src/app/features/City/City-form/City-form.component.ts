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
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { AuthService } from '../../../core/services/auth.service';
import { City } from '../City.model';
@Component({
  selector: 'app-City-form',
  imports: [GenericFormComponent],
  templateUrl: './City-form.component.html',
  styleUrl: './City-form.component.css',
})
export class CityFormComponent implements GenericFormConfig<City>, OnChanges {
  constructor(
    private toastr: ToastrService,
    private authService: AuthService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<City>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: City; 
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<City>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
  ];
  handleSave(model: City) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
