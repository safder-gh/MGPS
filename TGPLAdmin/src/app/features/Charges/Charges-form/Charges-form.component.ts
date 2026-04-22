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
import { Charges } from '../Charges.model';
@Component({
  selector: 'app-Charges-form',
  imports: [GenericFormComponent],
  templateUrl: './Charges-form.component.html',
  styleUrl: './Charges-form.component.css',
})
export class ChargesFormComponent implements GenericFormConfig<Charges>, OnChanges {
  constructor(
    private toastr: ToastrService,
    private authService: AuthService
  ) {
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Charges>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Charges; 
  fields: FormField<Charges>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
  ];
  handleSave(model: Charges) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}