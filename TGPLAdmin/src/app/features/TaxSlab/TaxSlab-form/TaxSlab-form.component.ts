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
import { RouteService } from '../../routes/route.service';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { UserService } from '../../users/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { TaxSlab } from '../TaxSlab.model';
import { HttpErrorResponse } from '@angular/common/http';
import { calculationType } from '../TaxSlab-calculationType.enum';
import { ActivitysService } from '../../Activity/Activitys.service';
@Component({
  selector: 'app-TaxSlab-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './TaxSlab-form.component.html',
  styleUrl: './TaxSlab-form.component.css',
})
export class TaxSlabFormComponent implements GenericFormConfig<TaxSlab>, OnChanges {
  constructor(
    private routeService: RouteService,
    private userService: UserService,
    private toastr: ToastrService,
    private authService: AuthService,
      private activityService: ActivitysService
  ) {
    this.loadUsers();
    this.loadActivity();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedRouteIds = (
        this.entity?.routes!.filter(
          (id): id is number => id !== undefined && id !== null
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
      this.selectedUsersIds = (
        this.entity?.users!.filter(
          (id): id is number => id !== undefined && id !== null
        ) ?? []
      )
        .map((r) => {
          return (r as unknown as Base).id;
        })
        .filter((id): id is number => id !== undefined && id !== null);
    }
  }
  @ViewChild('genericRouteList')
  genericRouteList!: GenericSelectionListComponent<TaxSlab>;
  @ViewChild('genericUserList')
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<TaxSlab>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: TaxSlab; // for edit mode
    activities: Base[] = [];
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];
  calculationTypeOptions = Object.keys(calculationType)
    .filter(key => isNaN(Number(key)))
    .map(key => ({
      id: calculationType[key as keyof typeof calculationType],
      name: key
    }));
  fields: FormField<TaxSlab>[] = [
      {
      key: 'activityId',
      label: 'Activity Name',
      type: 'select',
      options: [],
      required: true,
    },
     {
    key: 'type',
    label: 'Calculation Type',
    type: 'select',
    options: this.calculationTypeOptions,
    required: true,
  },
      { key: 'minValue', label: 'Min Value', type: 'number', readOnly: true},
    // { key: 'maxValue', label: 'Max Value', type: 'number', readOnly: true },
     { key: 'amount', label: 'Amountt', type: 'number', required: true },
     
  ];
  handleSave(model: TaxSlab) {
    model.routes = this.genericRouteList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadUsers() {
    this.userService.getAll('user').subscribe({
      next: (res) => {
        this.users = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
   loadActivity() {
    this.activityService.getAll('Activity').subscribe({
      next: (res) => {
        this.activities = res.data;
        const activityFieldIndex = this.fields.findIndex(
          (field) => field.key === 'activityId'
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
}