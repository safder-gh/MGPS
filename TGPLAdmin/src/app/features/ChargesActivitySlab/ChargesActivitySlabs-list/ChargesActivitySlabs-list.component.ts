import { Component, inject, OnInit } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ChargesActivitySlabsService } from '../ChargesActivitySlabs.service';
import { ToastrService } from 'ngx-toastr';
import { ChargesActivitySlabFormComponent } from '../ChargesActivitySlab-form/ChargesActivitySlab-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { ChargesActivitySlab } from '../ChargesActivitySlab.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ChargesType } from '../ChargesActivitySlab.chargesType.enum';
declare var $: any;
@Component({
  selector: 'app-ChargesActivitySlabs-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ChargesActivitySlabFormComponent,
  ],
  templateUrl: './ChargesActivitySlabs-list.component.html',
  styleUrl: './ChargesActivitySlabs-list.component.css',
})
export class ChargesActivitySlabsListComponent implements GenericListConfig<ChargesActivitySlab> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: ChargesActivitySlabsService, private toastr: ToastrService) {
   // this.loadData();
  }
  ngOnInit(): void {
  console.log('Navigation state:', history.state);

  this.chargesActivityId = Number(history.state?.data);

  if (!this.chargesActivityId || isNaN(this.chargesActivityId)) {
    this.toastr.error('ChargesActivityId not received');
    return;
  }

  this.loadDataByActivity();
}

  typeName: string = 'ChargesActivitySlab';
  title: string = 'ChargesActivitySlabs';
  columns: ColumnDef<ChargesActivitySlab>[] = [
    { field: 'name', caption: 'ChargesActivity Name', enableSearch: true },
    { field: 'type', caption: 'Type of transaction', enableSearch: true },
     { field: 'minValue', caption: 'Min Value', enableSearch: true },
      { field: 'maxValue', caption: 'Max Value', enableSearch: true },
  ];
  data: ChargesActivitySlab[] = [];
  chargesActivityId!: number;

  selectedData: ChargesActivitySlab = {
    name: '',
    chargesActivityId: 0,
    type: ChargesType.Amount,
  minValue: 0,
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
   onDelete(id: number) {
           this.apiService
             .delete<ApiResponse<ChargesActivitySlab>>(this.typeName, id)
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
    chargesActivityId: 0,
    type: ChargesType.Amount,
  minValue: 0,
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
  saveData(data: ChargesActivitySlab) {
    if (!data.id) {
      this.apiService.post<ApiResponse<ChargesActivitySlab>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<ChargesActivitySlab>>(this.typeName, data.id!, data!)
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
loadDataByActivity() {
  this.apiService
    .getByChargesActivityId(this.chargesActivityId)
    .subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err) => {
        this.toastr.error(err.message);
      }
    });
}

}