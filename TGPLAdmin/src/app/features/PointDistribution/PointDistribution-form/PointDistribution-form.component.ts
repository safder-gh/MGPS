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
import { PointDistribution } from '../PointDistribution.model';
import { HttpErrorResponse } from '@angular/common/http';
import { BusinessCategorysService } from '../../BusinessCategory/BusinessCategorys.service';
import { BusinesssService } from '../../Business/Businesss.service';
import { BusinessLocationsService } from '../../BusinessLocation/BusinessLocations.service';
import { CalculationType } from '../PointDistribution-CalculationType-enum';
@Component({
  selector: 'app-PointDistribution-form',
  imports: [GenericFormComponent],
  templateUrl: './PointDistribution-form.component.html',
  styleUrl: './PointDistribution-form.component.css',
})
export class PointDistributionFormComponent
  implements GenericFormConfig<PointDistribution>, OnChanges
{
  constructor(
    private toastr: ToastrService,
    private businessCategorysService: BusinessCategorysService,
    private businessService: BusinesssService,
    private businessLocationsService: BusinessLocationsService,
  ) {
    this.loadBusinessCategory();
    this.loadBusiness();
    this.loadBusinessLocation();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  @ViewChild('genericRouteList')
  genericRouteList!: GenericSelectionListComponent<PointDistribution>;
  @ViewChild('genericUserList')
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<PointDistribution>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: PointDistribution; // for edit mode
  businessCategories: Base[] = [];
  businesses: Base[] = [];
  businesslocations: Base[] = [];
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  calculationTypeOptions = Object.keys(CalculationType)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      id: Number(CalculationType[key as keyof typeof CalculationType]),
      name: key,
    }));
  fields: FormField<PointDistribution>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'businessCategoryId',
      label: 'Business Category',
      type: 'select',
      options: [],
      required: true,
    },
    { key: 'businessId', label: 'Business', type: 'select', options: [] },
    {
      key: 'businessLocationId',
      label: 'Business Location',
      type: 'select',
      options: [],
    },
    {
      key: 'calculationType',
      label: 'calculationType',
      type: 'select',
      options: this.calculationTypeOptions,
      required: true,
    },
    // { key: 'cardHolder', label: 'Card Holder', type: 'number', required: true },
    { key: 'cardOwner', label: 'Card Owner', type: 'number', required: true },
    {
      key: 'deductionFromTotal',
      label: 'Deduction From Total',
      type: 'checkbox',
    },
  ];
  handleSave(model: PointDistribution) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadBusinessCategory() {
    this.businessCategorysService.getAll('BusinessCategory').subscribe({
      next: (res) => {
        this.businessCategories = res.data;
        const businessCategoryFieldIndex = this.fields.findIndex(
          (field) => field.key === 'businessCategoryId',
        );
        if (businessCategoryFieldIndex !== -1) {
          this.fields[businessCategoryFieldIndex].options =
            this.businessCategories;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadBusiness() {
    this.businessService.getAll('Business').subscribe({
      next: (res) => {
        this.businesses = res.data;
        const businessFieldIndex = this.fields.findIndex(
          (field) => field.key === 'businessId',
        );
        if (businessFieldIndex !== -1) {
          this.fields[businessFieldIndex].options = this.businesses;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadBusinessLocation() {
    this.businessLocationsService.getAll('BusinessLocation').subscribe({
      next: (res) => {
        this.businesslocations = res.data;
        const businessLocationFieldIndex = this.fields.findIndex(
          (field) => field.key === 'businessLocationId',
        );
        if (businessLocationFieldIndex !== -1) {
          this.fields[businessLocationFieldIndex].options =
            this.businesslocations;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
