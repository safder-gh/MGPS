import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { FeedBacksService } from '../FeedBacks.service';
import { ToastrService } from 'ngx-toastr';
import { FeedBackFormComponent } from '../FeedBack-form/FeedBack-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { FeedBack } from '../FeedBack.model';
import { HttpErrorResponse } from '@angular/common/http';
import { ComplaintStatus } from '../FeedBack-Status-enum';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;

@Component({
  selector: 'app-FeedBacks-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    FeedBackFormComponent,
  ],
  templateUrl: './FeedBacks-list.component.html',
  styleUrl: './FeedBacks-list.component.css',
})
export class FeedBacksListComponent implements GenericListConfig<FeedBack> {
  authService: AuthService = inject(AuthService);

  constructor(
    private apiService: FeedBacksService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }

  typeName: string = 'Feedback';
  title: string = 'Feedbacks';

  columns: ColumnDef<FeedBack>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
    { field: 'email', caption: 'Email', enableSearch: true },
    { field: 'cellNumber', caption: 'Cell Number', enableSearch: true },
    { field: 'rating', caption: 'Rating', fieldType: 'rating' },
    { field: 'category', caption: 'Category' },
  ];

  data: FeedBack[] = [];

  selectedData: FeedBack = {
    name: '',
    email: '',
    cellNumber: '',
    appVersion: '',
    device: '',
    platform: '',
    comments: '',
    rating: 0,
    categoryId: 0,
  } as FeedBack;
  feedbackActions: GenericActions<FeedBack>[] = [
    {
      label: 'Edit',
      icon: 'bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'update',
    },
  ];
  onEdit(id: number) {
    const item = { ...this.data.filter((u) => u.id == id)[0] };
    item.status = ComplaintStatus[item.status as any] ?? item.status;
    this.selectedData = item;
    $('#editDataModal').modal('show');
  }

  onDelete(id: number) {}

  onAddNew() {
    this.selectedData = {
      name: '',
      email: '',
      cellNumber: '',
      appVersion: '',
      device: '',
      platform: '',
      comments: '',
      rating: 0,
      categoryId: 0,
    } as FeedBack;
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

  saveData(data: FeedBack) {
    if (!data.id) {
      const formData = new FormData();
      formData.append('name', data.name ?? '');
      formData.append('email', data.email ?? '');
      formData.append('cellNumber', data.cellNumber ?? '');
      formData.append('appVersion', data.appVersion ?? '');
      formData.append('device', data.device ?? '');
      formData.append('platform', data.platform ?? '');
      formData.append('comments', data.comments ?? '');
      formData.append('rating', data.rating.toString());
      formData.append('category', (data.category ?? 0).toString());

      this.apiService
        .postForm<ApiResponse<FeedBack>>(this.typeName, formData)
        .subscribe({
          next: (res: ApiResponse<FeedBack>) => {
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
      const editData = {
        id: data.id,
        reply: data.reply ?? '',
        status: Number(data.status ?? 0),
      };

      this.apiService
        .update<ApiResponse<FeedBack>>(this.typeName, data.id!, editData)
        .subscribe({
          next: (res: ApiResponse<FeedBack>) => {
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
