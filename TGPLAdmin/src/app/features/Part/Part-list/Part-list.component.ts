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
import { HttpErrorResponse } from '@angular/common/http';
import { PartFormComponent } from '../Part-form/Part-form.component';
import { Promotion } from '../../Promotion/Promotion.model';
import { PartService } from '../Part.service';
import { Part } from '../Part.model';
import { BaseComponent } from '../../../core/shared/base.component';
import {
  ExcelCsvUploaderComponent,
  FieldRule,
} from '../../../core/shared/excel-csv-uploader/excel-csv-uploader.component';
declare var $: any;
@Component({
  selector: 'app-Part-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    PartFormComponent,
    ExcelCsvUploaderComponent,
  ],
  templateUrl: './Part-list.component.html',
  styleUrl: './Part-list.component.css',
})
export class PartListComponent
  extends BaseComponent
  implements GenericListConfig<Part>
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(private apiService: PartService, private toastr: ToastrService) {
    super();
    this.loadData();
  }
  typeName: string = 'Parts';
  title: string = 'Parts';
  uploadRules: FieldRule[] = [
    { name: 'ItemCode', dataType: 'string', required: true, maxLength: 8 },
    { name: 'ItemDesc', dataType: 'string', required: true },
    { name: 'SaleRate', dataType: 'number', required: true },
    { name: 'Available', dataType: 'boolean', required: false },
  ];
  columns: ColumnDef<Part>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
    { field: 'category', caption: 'Category', enableSearch: true },
    { field: 'brand', caption: 'Brand', enableSearch: true },
    // { field: 'stockQuantity', caption: 'Stock Quantity' },
    // { field: 'sku', caption: 'Stock Keeping Unit', enableSearch: true },
    { field: 'price', caption: 'Price' },
  ];
  data: Part[] = [];
  selectedData: Part = {
    price: 0,
    stockQuantity: 0,
    sku: '',
    categoryId: '',
    category: '',
    brandId: '',
    brand: '',
    compatableModels: [],
    available: false,
    images: [],
    remimages: [],
    name: '',
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Part>>(this.typeName, id).subscribe({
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
      price: 0,
      stockQuantity: 0,
      sku: '',
      categoryId: '',
      category: '',
      brandId: '',
      brand: '',
      compatableModels: [],
      available: false,
      images: [],
      remimages: [],
      name: '',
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
  saveData(data: Part) {
    if (data.remimages) {
      data.remimages = data.remimages.filter((img) => img != null);
    }

    if (!data.id) {
      this.apiService
        .post<ApiResponse<Part>>(this.typeName, this.toFormData(data))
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
            this.toastr.error(JSON.stringify(err));
            console.error('HTTP Status:', err.status);
            console.error('Status Text:', err.statusText);
            console.error('URL:', err.url);
            console.error('Error Body:', err.error); // often your API’s JSON
            console.error('Complete Error:', err); //
          },
        });
    } else {
      this.apiService
        .update<ApiResponse<Part>>(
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
  toFormData(obj: Part): FormData {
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
  onDataImported(list: any[]) {
    this.apiService
      .bulk<ApiResponse<Part>>(`${this.typeName}/bulk`, list)
      .subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#uploadDataModal').modal('hide');
            this.toastr.success(res.message);
            this.loadData();
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(JSON.stringify(err));
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
        },
      });
  }
  openUpload() {
    this.uploadRules = [...this.uploadRules];
    $('#uploadDataModal').modal('show');
  }
}
