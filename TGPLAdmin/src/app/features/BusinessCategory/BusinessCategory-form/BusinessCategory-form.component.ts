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
import { UserService } from '../../users/user.service';
import { BusinessCategory } from '../BusinessCategory.model';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-BusinessCategory-form',
  imports: [GenericFormComponent],
  templateUrl: './BusinessCategory-form.component.html',
  styleUrl: './BusinessCategory-form.component.css',
})
export class BusinessCategoryFormComponent
  implements GenericFormConfig<BusinessCategory>, OnChanges
{
  constructor(
    private userService: UserService,
    private toastr: ToastrService,
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    // Update fields when entity changes (to trigger form rebuild)
    if (changes['entity']) {
      this.updateFields();
      // Set existing logo for file upload field in edit mode
      if (this.entity) {
        const logoFieldIndex = this._fields.findIndex(
          (item) => item['key'] === 'logoURL',
        );
        if (logoFieldIndex !== -1) {
          // Always reset options first
          this._fields[logoFieldIndex].options = [];

          // Only set options if logoURL has a valid value (not null, undefined, or empty string)
          if (
            this.entity.logoURL &&
            this.entity.logoURL !== null &&
            this.entity.logoURL !== undefined &&
            this.entity.logoURL !== ''
          ) {
            // For single file, wrap in array if it's an object with id/name
            if (typeof this.entity.logoURL === 'string') {
              // If it's just a URL string, create a Base object
              this._fields[logoFieldIndex].options = [
                { id: 0, name: this.entity.logoURL } as Base,
              ];
            } else if (Array.isArray(this.entity.logoURL)) {
              this._fields[logoFieldIndex].options = this.entity.logoURL;
            } else {
              this._fields[logoFieldIndex].options = [this.entity.logoURL];
            }
          }
        }
      }
    }
  }

  @Output() onSave = new EventEmitter<BusinessCategory>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: BusinessCategory; // for edit mode

  // All fields for Create mode
  private allFields: FormField<BusinessCategory>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    {
      key: 'logoURL',
      label: 'Logo',
      type: 'fileupload',
      options: [],
    },
  ];

  // Fields allowed in Edit mode
  private readonly editModeAllowedFields: (keyof BusinessCategory)[] = [
    'id',
    'name',
    'logoURL',
  ];

  _fields: FormField<BusinessCategory>[] = [];

  get fields(): FormField<BusinessCategory>[] {
    // Initialize on first access if not set
    if (this._fields.length === 0) {
      this.updateFields();
    }
    return this._fields;
  }

  private updateFields(): void {
    const isEditMode =
      this.entity?.id !== undefined &&
      this.entity?.id !== null &&
      this.entity.id > 0;

    if (isEditMode) {
      this._fields = this.allFields.filter((field) =>
        this.editModeAllowedFields.includes(field.key),
      );
    } else {
      this._fields = [...this.allFields];
    }
  }
  handleSave(model: BusinessCategory) {
    const isEditMode =
      model.id !== undefined && model.id !== null && model.id > 0;

    if (isEditMode) {
      const filteredModel: any = {};

      if (model.id !== undefined && model.id !== null)
        filteredModel.id = model.id;
      if (model.name !== undefined && model.name !== null)
        filteredModel.name = model.name;
      if (model.logoURL !== undefined && model.logoURL !== null)
        filteredModel.logoURL = model.logoURL;

      this.onSave.emit(filteredModel as BusinessCategory);
    } else {
      this.onSave.emit(model);
    }
  }
  handleCancel() {
    this.onCancel.emit();
  }
}
