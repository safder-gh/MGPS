import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericFormComponent } from '../../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../../core/shared/generic-form-config';
import { FormField } from '../../../core/shared/form-field.model';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { Holiday } from '../holiday.model';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { HttpErrorResponse } from '@angular/common/http';
import { BranchService } from '../../branches/branch.service';
@Component({
  selector: 'app-holiday-calender-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './holiday-calender-form.component.html',
  styleUrl: './holiday-calender-form.component.css',
})
export class HolidayCalenderFormComponent
  implements GenericFormConfig<Holiday>, OnChanges, OnInit
{
  constructor(
    private toastr: ToastrService,
    private branchService: BranchService
  ) {}
  ngOnInit(): void {
    this.loadBranches();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedBranches = this.entity?.branches
        ? this.entity?.branches
        : [];
    }
  }
  @ViewChild('genericBranchList')
  genericBranchList!: GenericSelectionListComponent<Holiday>;

  selectedBranches: number[] = [];
  branches: Base[] = [];
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Holiday>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Holiday; // for edit mode
  fields: FormField<Holiday>[] = [
    {
      key: 'id',
      label: 'id',
      type: 'hidden',
    },
    {
      key: 'onDated',
      label: 'Date',
      type: 'date',
      readOnly: true,
    },
    {
      key: 'name',
      label: 'Occasion',
      type: 'text',
      required: true,
    },
    {
      key: 'description',
      label: 'Description',
      type: 'text',
    },

    {
      key: 'isRecurring',
      label: 'Recurring',
      type: 'checkbox',
    },
    {
      key: 'isGlobal',
      label: 'Apply Globally',
      type: 'checkbox',
    },
  ];
  handleSave(model: Holiday) {
    model.branches = this.genericBranchList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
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
}
