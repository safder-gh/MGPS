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
import { UserService } from '../../users/user.service';
import { Manufacturer } from '../Manufacturer.model';
@Component({
  selector: 'app-Manufacturer-form',
  imports: [GenericFormComponent],
  templateUrl: './Manufacturer-form.component.html',
  styleUrl: './Manufacturer-form.component.css',
})
export class ManufacturerFormComponent implements GenericFormConfig<Manufacturer>, OnChanges {
  constructor(
    private userService: UserService,
    private toastr: ToastrService,
  ) {
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Manufacturer>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Manufacturer;
  fields: FormField<Manufacturer>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
  ];
  handleSave(model: Manufacturer) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}