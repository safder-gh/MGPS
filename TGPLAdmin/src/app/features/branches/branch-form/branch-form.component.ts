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
import { Base } from '../../../core/shared/base.model';
import { FormField } from '../../../core/shared/form-field.model';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { CityService } from '../../Cities/city.service';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../users/user.service';
import { User } from '../../users/user.model';
import { Branch } from '../branch.model';
import { HttpErrorResponse } from '@angular/common/http';
import { WorkshopService } from '../../WorkshopService/WorkshopService.model';
import { WorkshopServicesService } from '../../WorkshopService/WorkshopServices.service';
import { BranchService } from '../branch.service';
import {
  DayOfWeek,
  WorkingHoursComponent,
} from '../../../core/shared/working-hours/working-hours.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-branch-form',
  imports: [
    GenericFormComponent,
    GenericSelectionListComponent,
    WorkingHoursComponent,
    CommonModule,
  ],
  templateUrl: './branch-form.component.html',
  styleUrl: './branch-form.component.css',
})
export class BranchFormComponent
  implements GenericFormConfig<Branch>, OnChanges
{
  constructor(
    private cityService: CityService,
    private userService: UserService,
    private workshopService: WorkshopServicesService,
    private toastr: ToastrService,
    private branchService: BranchService
  ) {
    this.loadCities();
    this.loadUsers();
    this.loadServices();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entity']) {
      this.selectedUsersIds = this.entity?.users!;
      this.selectedServicesIds = this.entity?.services!;
      const tmp = this.entity?.dayRanges!;
      if (tmp) {
        const newRanges: {
          day: DayOfWeek;
          start: string;
          end: string;
        }[] = [];
        [] = [];
        for (const key in tmp) {
          tmp[key].forEach((range) => {
            newRanges.push({
              day: Number(key) as DayOfWeek,
              start: range.start,
              end: range.end,
            });
          });
        }
        this.initialRanges = newRanges;
      }
    }
  }
  initialRanges: { day: DayOfWeek; start: string; end: string }[] = [
    { day: DayOfWeek.Monday, start: '09:00', end: '13:00' },
    { day: DayOfWeek.Monday, start: '14:00', end: '17:00' },
    { day: DayOfWeek.Thursday, start: '10:00', end: '15:00' },
  ];

  disabledRanges = [];
  //   { day: 'Fri', start: '12:00', end: '13:00' }, // these slots are not selectable
  // ];

  onWorkingHoursChanged(dayRanges: any) {
    console.log('Updated day ranges', dayRanges);
    // send to backend as needed
  }

  @ViewChild('workingHours')
  workingHours!: WorkingHoursComponent;
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  @ViewChild('genericServiceList')
  genericServiceList!: GenericSelectionListComponent<WorkshopService>;
  @Output() onSave = new EventEmitter<Branch>();
  @Output() onCancel = new EventEmitter();
  cities: Base[] = [];
  handleSave(model: Branch) {
    model.dayRanges = this.workingHours.getRanges();
    model.users = this.genericUserList.getSelectedIds();
    model.services = this.genericServiceList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  fields: FormField<Branch>[] = [
    { key: 'id', label: '', type: 'hidden' },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'address', label: 'Address', type: 'text', required: true },
    { key: 'contactNumber', label: 'Contact Number', type: 'text' },
    { key: 'salesNumber', label: 'Sales Number', type: 'text' },
    { key: 'serviceNumber', label: 'Service Number', type: 'text' },
    { key: 'salesEmails', label: 'Sales Emails(csv)', type: 'text' },
    { key: 'serviceEmails', label: 'Service Emails(csv)', type: 'text' },
    {
      key: 'cityId',
      label: 'City',
      type: 'select',
      options: this.cities,
      required: true,
    },
  ];

  users: Base[] = [];
  services: Base[] = [];
  selectedUsersIds: number[] = [];
  selectedServicesIds: number[] = [];
  @Input() entity?: Branch;
  loadUsers() {
    this.userService.getByBranchId(this.branchService.currentBranch).subscribe({
      next: (res) => {
        this.users = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadCities() {
    this.cityService.getAll('city').subscribe({
      next: (res) => {
        this.cities = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'cityId')
        ].options = this.cities;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadServices() {
    this.workshopService.getAll('WorkshopService').subscribe({
      next: (res) => {
        this.services = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
