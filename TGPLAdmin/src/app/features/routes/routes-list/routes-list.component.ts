import { Component } from '@angular/core';
import { RouteFormComponent } from '../route-form/route-form.component';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { Route } from '../route.model';
import { RouteService } from '../route.service';
import { ToastrService } from 'ngx-toastr';
import { ColumnDef } from '../../../core/shared/columns.model';
import { FormsModule } from '@angular/forms';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';

declare var $: any;
@Component({
  selector: 'app-routes-list',
  imports: [
    RouteFormComponent,
    GenericListComponent,
    ModalComponent,
    FormsModule,
  ],
  templateUrl: './routes-list.component.html',
  styleUrl: './routes-list.component.css',
})
export class RoutesListComponent implements GenericListConfig<Route> {
  constructor(private apiService: RouteService, private toastr: ToastrService) {
    this.loadData();
  }

  typeName: string = 'route';
  title: string = 'Routes';
  columns: ColumnDef<Route>[] = [
    { field: 'name', caption: 'Route Name', enableSearch: true },
    { field: 'path', caption: 'Path', enableSearch: true },
    { field: 'icon', caption: 'Icon', fieldType: 'icon' },
    { field: 'badges', caption: 'Badges' },
    { field: 'roles', caption: 'Roles' },
  ];
  data: Route[] = [];
  selectedData: Route = {
    badges: '',
    icon: '',
    name: '',
    path: '',
    roles: [],
    orderIndex: 999,
  } as const;
  //selectedIds: number[] = [];
  onEdit(id: number) {
    var tempData: Route = this.data.filter((u) => u.id == id)[0];
    tempData.parentId = tempData['parent'] && tempData['parent']['id'];
    this.selectedData = tempData;
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Route>>(this.typeName, id).subscribe({
      next: (res) => {
        if (res.responseStatus == 0) {
          this.toastr.error(res.message);
        } else {
          this.apiService.routesChangeSubject.next(true);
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
      badges: '',
      icon: '',
      name: '',
      path: '',
      roles: [],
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
  saveData(data: Route) {
    const regex = /^[A-Za-z-/]+$/;
    data.path = data.path.toLowerCase();
    if (!regex.test(data.path)) {
      this.toastr.error(
        'Path can have only alphabet (a-z) , underscore (-) and back slash(/).'
      );
      return;
    }
    if (!(data.roles.length > 0)) {
      this.toastr.error('Select atleast one role.');
      return;
    }
    if (!data.id) {
      this.apiService.post<ApiResponse<Route>>(this.typeName, data).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            $('#editDataModal').modal('hide');
            this.toastr.success(res.message);
            this.loadData();
            this.apiService.routesChangeSubject.next(true);
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
    } else {
      this.apiService
        .update<ApiResponse<Route>>(this.typeName, data.id!, data!)
        .subscribe({
          next: (res) => {
            if (res.responseStatus == 0) {
              this.toastr.error(res.message);
            } else {
              $('#editDataModal').modal('hide');
              this.toastr.success(res.message);
              this.loadData();
              this.apiService.routesChangeSubject.next(true);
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
