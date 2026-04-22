import {
  Component,
  EventEmitter,
  inject,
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

import { Complaint } from '../Complaint.model';

import { ComplaintCategorysService } from '../../ComplaintCategory/ComplaintCategorys.service';
import { ComplaintsService } from '../Complaints.service';
import { Base } from '../../../core/shared/base.model';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../users/user.service';
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { User } from '../../users/user.model';
@Component({
  selector: 'app-Complaint-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './Complaint-form.component.html',
  styleUrl: './Complaint-form.component.css',
})
export class ComplaintFormComponent
  implements GenericFormConfig<Complaint>, OnChanges, OnInit
{
  selectedUsersIds: number[] = [];
  selectedRouteIds: number[] = [];
  users: Base[] = [];
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  complaintCategoriesService = inject(ComplaintCategorysService);
  complaintService = inject(ComplaintsService);
  constructor(
    private toastr: ToastrService,
    private userService: UserService
  ) {}
  ngOnInit(): void {
    this.loadUsers();
    if (this.formType == 'ForwordTo') {
      this.fields = [
        { key: 'id', label: '', type: 'hidden' },
        { key: 'ticket', label: 'Ticket', type: 'text', readOnly: true },
        {
          key: 'description',
          label: 'Description',
          type: 'text',
          readOnly: true,
        },
      ];
      this.loadComplaintCategories();
    } else if (this.formType == 'Update') {
      this.fields = [
        { key: 'id', label: '', type: 'hidden' },
        { key: 'ticket', label: 'Ticket', type: 'text', readOnly: true },
        {
          key: 'description',
          label: 'Description',
          type: 'longtext',
        },
        {
          key: 'statusId',
          label: 'Status',
          type: 'select',
          options: this.complaintStatuses,
          required: true,
        },
      ];
      this.loadComplaintSatuses();
    }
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

  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Complaint>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Complaint; // for edit mode
  @Input() formType: 'ForwordTo' | 'Update' = 'ForwordTo';
  complaintCategories: any;
  complaintStatuses: Base[] = [];

  fields: FormField<Complaint>[] = [];
  loadComplaintCategories() {
    this.userService.getAll('user').subscribe({
      next: (res) => {
        this.complaintCategories = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'categoryId')
        ].options = this.complaintCategories;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  loadComplaintSatuses() {
    this.complaintService.getAllComplaintStatuses().subscribe({
      next: (res) => {
        this.complaintStatuses = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'statusId')
        ].options = this.complaintStatuses;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  handleSave(model: Complaint) {
    model.users = this.genericUserList.getSelectedIds();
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
      error: (err) => {
        this.toastr.error(err.message);
      },
    });
  }
}
