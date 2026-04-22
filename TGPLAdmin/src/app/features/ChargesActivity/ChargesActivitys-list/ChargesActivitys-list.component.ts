import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ChargesActivitysService } from '../ChargesActivitys.service';
import { ToastrService } from 'ngx-toastr';
import { ChargesActivityFormComponent } from '../ChargesActivity-form/ChargesActivity-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { ChargesActivity } from '../ChargesActivity.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;
@Component({
  selector: 'app-ChargesActivitys-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ChargesActivityFormComponent,
  ],
  templateUrl: './ChargesActivitys-list.component.html',
  styleUrl: './ChargesActivitys-list.component.css',
})
export class ChargesActivitysListComponent implements GenericListConfig<ChargesActivity> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: ChargesActivitysService, private toastr: ToastrService, private router: Router) {
    this.loadData();
  }
  typeName: string = 'ChargesActivity';
  title: string = 'Charges Activities';
  columns: ColumnDef<ChargesActivity>[] = [
    { field: 'activityName', caption: 'Activity', enableSearch: true },
    { field: 'chargeName', caption: 'Charges', enableSearch: true },
  ];
   handleAction(event: { action: string; item: ChargesActivity }) {
        if (event.action == 'edit') {
          this.onEdit(event.item.id!);
        } else if (event.action == 'delete') {
          this.onDelete(event.item.id!);
        } else if (event.action == 'copy') {
          this.onCopy(event.item.id!);
        } else if (event.action == 'slabs') {
          this.router.navigate(['/chargesactivityslabs'], {
            state: { data: event.item.id! }, // hidden
          });
        }
      }
      onCopy(id: number) {
        const entity = this.data.filter((u) => u.id == id)[0];
        entity.id = undefined;
        //entity.effectiveDate = new Date();
        this.selectedData = entity;
        $('#editDataModal').modal('show');
      }
  data: ChargesActivity[] = [];
  actions: GenericActions<ChargesActivity>[] = [
        {
          label: 'Slabs',
          icon: 'bi bi-bar-chart-steps',
          class: 'btn btn-sm btn-outline-primary flex-fill',
          eventName: 'slabs',
        },
        {
          label: 'Copy',
          icon: 'bi bi-copy',
          class: 'btn btn-sm btn-outline-primary flex-fill',
          eventName: 'copy',
        },
        {
          label: 'Edit',
          icon: 'bi bi-pencil',
          class: 'btn btn-sm btn-outline-primary flex-fill',
          eventName: 'edit',
        },
    
        {
          label: 'Delete',
          icon: 'bi bi-trash',
          class: 'btn btn-sm btn-outline-danger flex-fill',
          eventName: 'delete',
        },
      ];
  selectedData: ChargesActivity = {
    name: '',
    activityId: 0,
    chargeId: 0,
    routes: [],
    users: [],
  } as const;
  
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
   onDelete(id: number) {
         this.apiService
           .delete<ApiResponse<ChargesActivity>>(this.typeName, id)
           .subscribe({
             next: (res) => {
               if (res.responseStatus == 0) {
                 this.toastr.error(res.message);
               } else {
                 this.toastr.success(res.message);
                 this.loadData();
               }
             },
             error: (err: HttpErrorResponse) => {
               this.toastr.error(err.message, 'Error');
             },
           });
       }
  onAddNew() {
    this.selectedData = {
    name: '',
    activityId: 0,
    chargeId: 0,
      routes: [],
      users: [],
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    this.apiService.getAll(this.typeName).subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  saveData(data: ChargesActivity) {
    if (!data.id) {
      this.apiService.post<ApiResponse<ChargesActivity>>(this.typeName, data).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#editDataModal').modal('hide');
            this.toastr.success(res.message);
            this.loadData();
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
    } else {
      this.apiService
        .update<ApiResponse<ChargesActivity>>(this.typeName, data.id!, data!)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              this.loadData();
            }
          },
          error: (err: HttpErrorResponse) => {
            this.toastr.error(err.message, 'Error');
          },
        });
    }
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}