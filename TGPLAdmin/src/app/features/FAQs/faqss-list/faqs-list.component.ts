import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { FAQs } from '../faqs.model';
import { HttpErrorResponse } from '@angular/common/http';
import { FAQssService } from '../faqss.service';
import { FAQsFormComponent } from '../faqs-form/faqs-form.component';

declare var $: any;
@Component({
  selector: 'app-FAQss-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    FAQsFormComponent,
  ],
  templateUrl: './faqs-list.component.html',
  styleUrl: './faqs-list.component.css',
})
export class FAQssListComponent implements GenericListConfig<FAQs> {
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: FAQssService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }
  typeName: string = 'FAQ';
  title: string = 'FAQs';
  columns: ColumnDef<FAQs>[] = [
    {
      field: 'question',
      caption: 'Question',
      enableSearch: true,
      fieldType: 'html',
    },
    {
      field: 'answer',
      caption: 'Answer',
      enableSearch: true,
      fieldType: 'html',
    },
    {
      field: 'orderIndex',
      caption: 'Order',
      enableSearch: true,
    },
  ];
  data: FAQs[] = [];
  selectedData: FAQs = {
    name: '',
    answer: '',
    question: '',
    orderIndex: 999,
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<FAQs>>(this.typeName, id).subscribe({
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
      answer: '',
      question: '',
      orderIndex: 999,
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
  saveData(data: FAQs) {
    if (!data.id) {
      this.apiService.post<ApiResponse<FAQs>>(this.typeName, data).subscribe({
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
        .update<ApiResponse<FAQs>>(this.typeName, data.id!, data!)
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
