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
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { WorkshopService } from '../WorkshopService.model';
import { WorkshoServiceCategorysService } from '../../WorkshoServiceCategory/WorkshoServiceCategorys.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Branch } from '../../branches/branch.model';
import { BranchService } from '../../branches/branch.service';
@Component({
  selector: 'app-WorkshopService-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './WorkshopService-form.component.html',
  styleUrl: './WorkshopService-form.component.css',
})
export class WorkshopServiceFormComponent
  implements GenericFormConfig<WorkshopService>, OnChanges
{
  constructor(
    private toastr: ToastrService,
    private wsServiceCategory: WorkshoServiceCategorysService,
    private branchService: BranchService
  ) {
    this.loadCategories();
    this.loadBranches();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedBranches = this.entity?.branches!;
    }
  }
  @ViewChild('genericBranchList')
  genericBranchList!: GenericSelectionListComponent<Branch>;
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<WorkshopService>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: WorkshopService; // for edit mode
  categories: Base[] = [];
  selectedBranches: number[] = [];
  branches: Base[] = [];
  fields: FormField<WorkshopService>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'text' },
    {
      key: 'categoryId',
      label: 'Category',
      type: 'select',
      options: this.categories,
      required: true,
    },
  ];
  handleSave(model: WorkshopService) {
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
  loadCategories() {
    this.wsServiceCategory.getAll('workshopserviceCategory').subscribe({
      next: (res) => {
        this.categories = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'categoryId')
        ].options = this.categories;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
