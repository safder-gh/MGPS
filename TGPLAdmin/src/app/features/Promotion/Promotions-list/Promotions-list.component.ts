import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { PromotionsService } from '../Promotions.service';
import { ToastrService } from 'ngx-toastr';
import { PromotionFormComponent } from '../Promotion-form/Promotion-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Promotion } from '../Promotion.model';
import { HttpErrorResponse } from '@angular/common/http';
import { BaseComponent } from '../../../core/shared/base.component';
import { GenericActions } from '../../../core/shared/generic-action.model';
declare var $: any;
@Component({
  selector: 'app-Promotions-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PromotionFormComponent,
  ],
  templateUrl: './Promotions-list.component.html',
  styleUrl: './Promotions-list.component.css',
})
export class PromotionsListComponent
  extends BaseComponent
  implements GenericListConfig<Promotion>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: PromotionsService,
    private toastr: ToastrService
  ) {
    super();
    this.loadData();
  }
  typeName: string = 'Promotion';
  title: string = 'Promotions';
  actions: GenericActions<Promotion>[] = [
    {
      label: 'Edit',
      icon: 'bi bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'update',
    },
  ];
  columns: ColumnDef<Promotion>[] = [
    { field: 'name', caption: 'Promotion Name', enableSearch: true },
    {
      field: 'description',
      caption: 'Description',
      enableSearch: true,
      fieldType: 'html',
    },
    { field: 'startDate', caption: 'Start', enableSearch: true },
    { field: 'endDate', caption: 'End', enableSearch: true },
  ];
  data: Promotion[] = [];
  selectedData: Promotion = {
    name: '',
    description: '',
    startDate: new Date(),
    endDate: new Date(),
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService
      .delete<ApiResponse<Promotion>>(this.typeName, id)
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
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
        },
      });
  }
  onAddNew() {
    this.selectedData = {
      name: '',
      description: '',
      startDate: new Date(),
      endDate: new Date(),
      images: [],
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
  saveData(data: Promotion) {
    if (!data.id) {
      if (new Date(data.startDate) < new Date(new Date().getDate() + 1)) {
        this.toastr.info("Start Date can't be less then current date.");
        return;
      }
    }
    if (
      new Date(data.startDate) < new Date(new Date(data.endDate).getDate() + 1)
    ) {
      this.toastr.info('End must be greater tha or equal start date.');
      return;
    }
    if (data.remimages) {
      data.remimages = data.remimages.filter((img) => img != null);
    }

    if (!data.id) {
      this.apiService
        .post<ApiResponse<Promotion>>(
          `${this.typeName}?IsCurrentlyActive=true`,
          this.toFormData(data)
        )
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
    } else {
      this.apiService
        .update<ApiResponse<Promotion>>(
          this.typeName,
          data.id!,
          this.toFormData(data)
        )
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
            console.error('HTTP Status:', err.status);
            console.error('Status Text:', err.statusText);
            console.error('URL:', err.url);
            console.error('Error Body:', err.error); // often your API’s JSON
            console.error('Complete Error:', err); //
          },
        });
    }
  }
  toFormData(obj: Promotion): FormData {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (value instanceof FileList) {
        Array.from(value).forEach((file) =>
          formData.append(key, file, file.name)
        );
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });
    // for (const [key, value] of (formData as any).entries()) {
    //   console.log(key, value);
    // }
    return formData;
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
}
