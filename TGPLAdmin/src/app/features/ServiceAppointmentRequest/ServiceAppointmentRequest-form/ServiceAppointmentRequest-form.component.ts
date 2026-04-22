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
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { ServiceAppointmentRequest } from '../ServiceAppointmentRequest.model';
import { EnumToBaseListPipe } from '../../../core/shared/enum-to-base-list.pipe';
import { ServiceAppointmentStatus } from '../serviceappointment-status.enum';

@Component({
  selector: 'app-ServiceAppointmentRequest-form',
  imports: [GenericFormComponent],
  templateUrl: './ServiceAppointmentRequest-form.component.html',
  styleUrl: './ServiceAppointmentRequest-form.component.css',
})
export class ServiceAppointmentRequestFormComponent
  implements GenericFormConfig<ServiceAppointmentRequest>, OnChanges
{
  constructor(private toastr: ToastrService) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  enumToBaseList = new EnumToBaseListPipe();

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<ServiceAppointmentRequest>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: ServiceAppointmentRequest; // for edit mode

  fields: FormField<ServiceAppointmentRequest>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'onDated', label: 'Dated', type: 'text', readOnly: true },
    { key: 'notes', label: 'Notes', type: 'longtext' },
    {
      key: 'statusId',
      label: 'Satatus',
      type: 'select',
      options: this.enumToBaseList.transform(ServiceAppointmentStatus),
      required: true,
    },
  ];
  handleSave(model: ServiceAppointmentRequest) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
