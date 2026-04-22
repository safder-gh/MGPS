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
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { ChargesActivitySlab } from '../ChargesActivitySlab.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ChargesActivitysService } from '../../ChargesActivity/ChargesActivitys.service';
import { ChargesType } from '../ChargesActivitySlab.chargesType.enum';
@Component({
  selector: 'app-ChargesActivitySlab-form',
  imports: [GenericFormComponent],
  templateUrl: './ChargesActivitySlab-form.component.html',
  styleUrl: './ChargesActivitySlab-form.component.css',
})
export class ChargesActivitySlabFormComponent implements GenericFormConfig<ChargesActivitySlab>, OnChanges {
  constructor(
    private toastr: ToastrService,
    private chargesActivitysService: ChargesActivitysService
  ) {
    this.loadChargesActivity();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<ChargesActivitySlab>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: ChargesActivitySlab;
  chargesactivities: Base[] = [];
  calculationTypeOptions = Object.keys(ChargesType)
    .filter(key => isNaN(Number(key)))
    .map(key => ({
      id: ChargesType[key as keyof typeof ChargesType],
      name: key
    }));
  fields: FormField<ChargesActivitySlab>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'chargesActivityId', label: 'chargesActivity', type: 'select', options: [], required: true },    
    {
      key: 'type',
    label: 'ChargesType',
    type: 'select',
    options: this.calculationTypeOptions,
    required: true,
    },
    { key: 'minValue', label: 'Min Value', type: 'number', required: true, readOnly: true },
  ];
  handleSave(model: ChargesActivitySlab) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadChargesActivity() {
    this.chargesActivitysService.getAll('ChargesActivity').subscribe({
      next: (res) => {
        this.chargesactivities = res.data;
        const chargesActivityFieldIndex = this.fields.findIndex(
          (field) => field.key === 'chargesActivityId'
        );
        if (chargesActivityFieldIndex !== -1) {
          this.fields[chargesActivityFieldIndex].options = this.chargesactivities;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}