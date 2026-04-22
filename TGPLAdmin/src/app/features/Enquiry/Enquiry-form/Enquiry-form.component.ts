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
import { GenericSelectionListComponent } from '../../../core/shared/generic-checkbox-list/generic-checkbox-list.component';
import { Base } from '../../../core/shared/base.model';
import { RouteService } from '../../routes/route.service';
import { ToastrService } from 'ngx-toastr';
import { ArrayToPropertyPipe } from '../../../core/shared/arrayToProperty.pipe';
import { UserService } from '../../users/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Enquiry } from '../Enquiry.model';
import { EnquirysService } from '../Enquirys.service';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../users/user.model';

@Component({
  selector: 'app-Enquiry-form',
  imports: [GenericFormComponent, GenericSelectionListComponent],
  templateUrl: './Enquiry-form.component.html',
  styleUrl: './Enquiry-form.component.css',
})
export class EnquiryFormComponent
  implements GenericFormConfig<Enquiry>, OnChanges, OnInit
{
  @ViewChild('genericUserList')
  genericUserList!: GenericSelectionListComponent<User>;
  arrayToNames = new ArrayToPropertyPipe();
  @Output() onSave = new EventEmitter<Enquiry>();
  @Output() onCancel = new EventEmitter();
  @Input() entity?: Enquiry; // for edit mode
  statuses: Base[] = [];
  routes: Base[] = [];
  users: Base[] = [];
  selectedRouteIds: number[] = [];
  selectedUsersIds: number[] = [];

  fields: FormField<Enquiry>[] = [
    { key: 'id', label: '', type: 'hidden' },
    {
      key: 'query',
      label: 'Query',
      type: 'longtext',
      readOnly: true,
    },
    {
      key: 'reply',
      label: 'Reply',
      type: 'longtext',
    },
    {
      key: 'statusId',
      label: 'Status',
      type: 'select',
      options: this.statuses,
      required: true,
    },
  ];

  constructor(
    private toastr: ToastrService,
    private enquiryService: EnquirysService,
    private userService: UserService
  ) {}
  ngOnInit(): void {
    this.loadAlStatuses();
    this.loadUsers();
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

  handleSave(model: Enquiry) {
    model.users = this.genericUserList.getSelectedIds();
    this.onSave.emit(model);
  }
  handleCancel() {
    this.onCancel.emit();
  }
  loadAlStatuses() {
    this.enquiryService.getAllStatuses().subscribe({
      next: (res) => {
        this.statuses = res.data;
        this.fields[
          this.fields.findIndex((item) => item['key'] === 'statusId')
        ].options = this.statuses;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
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
