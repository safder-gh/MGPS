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
import { PointsSlabMaster } from '../PointsSlabMaster.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivitysService } from '../../Activity/Activitys.service';
import { membershipsService } from '../../membership/memberships.service';
import { BusinesssService } from '../../Business/Businesss.service';
import { BusinessCategorysService } from '../../BusinessCategory/BusinessCategorys.service';
import { BusinessLocationsService } from '../../BusinessLocation/BusinessLocations.service';
@Component({
  selector: 'app-PointsSlabMaster-form',
  imports: [GenericFormComponent],
  templateUrl: './PointsSlabMaster-form.component.html',
  styleUrl: './PointsSlabMaster-form.component.css',
})
export class PointsSlabMasterFormComponent
  implements GenericFormConfig<PointsSlabMaster>, OnChanges
{
  constructor(
    private toastr: ToastrService,
    private activityService: ActivitysService,
    private membershipsService: membershipsService,
    private businessService: BusinesssService,
    private businessCategorysService: BusinessCategorysService,
    private businessLocationsService: BusinessLocationsService,
  ) {
    this.loadActivities();
    this.loadMemberships();
    this.loadBusiness();
    this.loadBusinessCategory();
    this.loadBusinessLocation();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
    }
  }
  @Output() onSave = new EventEmitter<PointsSlabMaster>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: PointsSlabMaster; // for edit mode
  activities: Base[] = [];
  memberships: Base[] = [];
  businesses: Base[] = [];
  businesscategories: Base[] = [];
  businesslocations: Base[] = [];
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  fields: FormField<PointsSlabMaster>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'membershipId',
      label: 'MemberShip Name',
      type: 'select',
      options: [],
      required: true,
    },
    {
      key: 'activityId',
      label: 'Activity',
      type: 'select',
      options: [],
      required: true,
    },
    {
      key: 'businessCategoryId',
      label: 'BusinessCategory',
      type: 'select',
      options: [],
    },
    {
      key: 'businessId',
      label: 'Business',
      type: 'select',
      options: [],
    },
    {
      key: 'businessLocationId',
      label: 'BusinessLocation',
      type: 'select',
      options: [],
    },
    { key: 'effectiveFrom', label: 'EffectiveFrom', type: 'date' },
    { key: 'effectiveTo', label: 'EffectiveTo', type: 'date' },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ];
  handleSave(model: PointsSlabMaster) {
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }

  loadActivities() {
    this.activityService.getAll('Activity').subscribe({
      next: (res) => {
        this.activities = res.data;
        const activityFieldIndex = this.fields.findIndex(
          (field) => field.key === 'activityId',
        );
        if (activityFieldIndex !== -1) {
          this.fields[activityFieldIndex].options = this.activities;
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadMemberships() {
    this.membershipsService.getAll('Membership').subscribe({
      next: (res) => {
        this.memberships = res.data;
        const membershipFieldIndex = this.fields.findIndex(
          (field) => field.key === 'membershipId',
        );
        if (membershipFieldIndex !== -1) {
          this.fields[membershipFieldIndex].options = this.memberships;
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
  loadBusinessCategory() {
    this.businessCategorysService.getAll('BusinessCategory').subscribe({
      next: (res) => {
        this.businesscategories = res.data;
        const businessCategoryFieldIndex = this.fields.findIndex(
          (item) => item['key'] === 'businessCategoryId',
        );
        if (businessCategoryFieldIndex !== -1) {
          this.fields[businessCategoryFieldIndex].options =
            this.businesscategories;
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
