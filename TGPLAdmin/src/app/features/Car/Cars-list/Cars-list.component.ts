import {
  Component,
  ElementRef,
  inject,
  Input,
  input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { CarsService } from '../Cars.service';
import { ToastrService } from 'ngx-toastr';
import { CarFormComponent } from '../Car-form/Car-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { GenericPaginationComponent } from '../../../core/shared/generic-pagination/generic-pagination.component';
import { UserService } from '../../users/user.service';
import { Car, DocType } from '../Car.model';
import { CarStatus } from '../car-status.enum';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { BranchService } from '../../branches/branch.service';
import { EngineType } from '../car-enginetype.enum';
import {
  ExcelCsvUploaderComponent,
  FieldRule,
} from '../../../core/shared/excel-csv-uploader/excel-csv-uploader.component';
import { Router } from '@angular/router';
declare var $: any;
@Component({
  selector: 'app-Cars-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    ExcelCsvUploaderComponent,
    GenericPaginationComponent,
  ],
  templateUrl: './Cars-list.component.html',
  styleUrl: './Cars-list.component.css',
})
export class CarsListComponent
  implements GenericListConfig<Car>, OnChanges, OnInit
{
  uploadRules: FieldRule[] = [];
  @ViewChild('fileInput') fileInput!: ElementRef;
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  constructor(
    private apiService: CarsService,
    private branchService: BranchService,
    private toastr: ToastrService,
    private router: Router,
  ) {}
  ngOnInit(): void {
    this.loadDocTypes();
    this.loadData();
    this.branchService.branchChangeSubject.subscribe((res) => {
      this.branchService.currentBranch = res;
      this.loadData();
    });
  }
  ngOnChanges(changes: SimpleChanges): void {
    const statusOrEngineChanged =
      (changes['status'] && !changes['status'].firstChange) ||
      (changes['engineType'] && !changes['engineType'].firstChange);
    if (statusOrEngineChanged) {
      this.loadPage(1, this.pageSize);
    }
    if (changes['status']) {
      this.title =
        this.engineType == EngineType.Car
          ? this.status == CarStatus.Used
            ? 'Old Cars'
            : 'New Cars'
          : 'Bikes';
      this.showAddNew =
        this.engineType == EngineType.Car
          ? this.status == CarStatus.Used
            ? true
            : false
          : false;
      this.actions =
        this.status == CarStatus.Used
          ? [
              {
                label: 'Edit',
                icon: 'bi-pencil',
                class: 'btn btn-sm btn-outline-primary flex-fill',
                eventName: 'update',
              },
              {
                label: 'Delete',
                icon: 'bi-trash',
                class: 'btn btn-sm btn-outline-danger flex-fill',
                eventName: 'delete',
              },
            ]
          : [
              {
                label: 'Edit',
                icon: 'bi bi-pencil',
                class: 'btn btn-sm btn-outline-primary flex-fill',
                eventName: 'update',
              },
              {
                label: 'Delete',
                icon: 'bi-trash',
                class: 'btn btn-sm btn-outline-danger flex-fill',
                eventName: 'delete',
              },
            ];
      this.columns =
        this.engineType == EngineType.Car
          ? this.status == CarStatus.Used
            ? [
                // { field: 'model', caption: 'Model', enableSearch: true },
                { field: 'year', caption: 'Year', enableSearch: true },
                { field: 'description', caption: 'Desc', enableSearch: true },
                {
                  field: 'price',
                  caption: 'Price',
                  enableSearch: true,
                },
                {
                  field: 'registerationDate',
                  caption: 'Registeration Date',
                  enableSearch: true,
                },
                {
                  field: 'registerationCity',
                  caption: 'Registeration City',
                  enableSearch: true,
                },
                {
                  field: 'contactNumber',
                  caption: 'Contact Number',
                  enableSearch: true,
                },
                {
                  field: 'branch',
                  caption: 'Branch',
                  enableSearch: true,
                },
              ]
            : [
                {
                  field: 'prodCode',
                  caption: 'Prod Code',
                  enableSearch: true,
                },
                {
                  field: 'versionCode',
                  caption: 'Version Code',
                  enableSearch: true,
                },
                { field: 'description', caption: 'Desc', enableSearch: true },
                {
                  field: 'price',
                  caption: 'Price',
                  enableSearch: true,
                },
                {
                  field: 'taxForFiler',
                  caption: 'Tax For Filer',
                  enableSearch: true,
                },
                {
                  field: 'taxForNoneFiler',
                  caption: 'Tax For None Filer',
                  enableSearch: true,
                },
              ]
          : [
              { field: 'description', caption: 'Desc', enableSearch: true },
              {
                field: 'price',
                caption: 'Price',
                enableSearch: true,
              },
            ];

      this.uploadRules =
        this.engineType == EngineType.Car
          ? this.status == CarStatus.Used
            ? [
                {
                  name: 'ProdCode',
                  dataType: 'string',
                  required: true,
                  maxLength: 8,
                },
                // {
                //   name: 'Model',
                //   dataType: 'string',
                //   required: true,
                // },
                {
                  name: 'Year',
                  dataType: 'number',
                  required: true,
                },
                { name: 'Description', dataType: 'string', required: true },
                { name: 'SalePrice', dataType: 'number', required: true },
                {
                  name: 'RegisterationCity',
                  dataType: 'string',
                  required: true,
                },
                { name: 'RegisterationDate', dataType: 'date', required: true },
                {
                  name: 'RegisterationNumber',
                  dataType: 'string',
                  required: true,
                },
                {
                  name: 'Mileage',
                  dataType: 'number',
                  required: true,
                },
                {
                  name: 'ContactNumber',
                  dataType: 'string',
                  required: false,
                },
                { name: 'IsActive', dataType: 'boolean', required: false },
              ]
            : [
                {
                  name: 'ProdCode',
                  dataType: 'string',
                  required: true,
                  maxLength: 8,
                },
                { name: 'VersionCode', dataType: 'string', required: true },
                { name: 'Description', dataType: 'string', required: true },
                { name: 'SalePrice', dataType: 'number', required: true },
                { name: 'Filer', dataType: 'number', required: true },
                { name: 'NonFiler', dataType: 'number', required: true },
                { name: 'IsActive', dataType: 'boolean', required: false },
              ]
          : [
              {
                name: 'ProdCode',
                dataType: 'string',
                required: true,
                maxLength: 8,
              },
              { name: 'Description', dataType: 'string', required: true },
              { name: 'SalePrice', dataType: 'number', required: true },
              { name: 'IsActive', dataType: 'boolean', required: false },
            ];
    }
  }
  docTypes: DocType[] = [];
  showAddNew: boolean = true;
  showCSV: boolean = true;
  actions: GenericActions<Car>[] = [];
  @Input() status: CarStatus = CarStatus.Used;
  @Input() engineType: EngineType = EngineType.Car;
  typeName: string = 'cars';
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  title: string =
    this.engineType == EngineType.Car
      ? this.status == CarStatus.Used
        ? 'Old Cars'
        : 'New Cars'
      : 'Bikes';
  columns: ColumnDef<Car>[] = [];
  data: Car[] = [];
  selectedData: Car = {
    name: '',
    make: '',
    description: '',
    VehicleModelId: '',
    taxForFiler: 0,
    taxForNoneFiler: 0,
    price: 0,
    mileage: 0,
    carStatus: this.status,
    engineType: this.engineType,
    isAvailable: false,
    manufacturerId: '',
    branchId: '',
    registerationNumber: '',
    remarks: '',
    registerationCityId: '',
    registerationDate: new Date(),
    images: [],
    versionCode: '',
    prodCode: '',
    year: 0,
  } as const;
  // handleAction(event: { action: string; item: Car }) {
  //   if (event.action == 'update') {
  //     this.onEdit(event.item.id!);
  //   } else if (event.action == 'delete') {
  //     this.onDelete(event.item.id!);
  //   }
  // }
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    this.router.navigate(['/car-form'], {
      state: {
        entity: this.selectedData,
        status: this.status,
        engineType: this.engineType,
      },
    });
    //$('#editDataModal').modal('show');
  }
  onDelete(id: number) {
    this.apiService.delete<ApiResponse<Car>>(this.typeName, id).subscribe({
      next: (res) => {
        if (res.responseStatus == 0) {
          this.toastr.error(res.message);
        } else {
          this.toastr.success(res.message);
          this.loadPage(this.pageNumber, this.pageSize);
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
      make: '',
      description: '',
      VehicleModelId: '',
      taxForFiler: 0,
      taxForNoneFiler: 0,
      price: 0,
      mileage: 0,
      carStatus: this.status,
      engineType: this.engineType,
      isAvailable: true,
      manufacturerId: '',
      branchId: '',
      registerationNumber: '',
      remarks: '',
      registerationCityId: '',
      registerationDate: new Date(),
      images: [],
      versionCode: '',
      prodCode: '',
      documents: this.docTypes,
      year: 0,
    } as const;
    this.router.navigate(['/car-form'], {
      state: {
        entity: this.selectedData,
        status: this.status,
        engineType: this.engineType,
      },
    });
  }

  loadData() {
    this.loadPage(this.pageNumber, this.pageSize);
  }

  loadPage(pageNumber: number, pageSize?: number): void {
    const size = pageSize ?? this.pageSize;
    // BranchId optional — send null until admin explicitly provides a branch (e.g. via filter)
    const branchId: number | null = null;
    this.apiService
      .getCarsPaged(pageNumber, size, this.status, this.engineType, branchId)
      .subscribe({
        next: (res: any) => {
          // Same behaviour as original getall: support data as array or as paged object (camelCase/PascalCase, wrapped or unwrapped)
          const data = res?.data ?? res?.Data ?? res;
          if (Array.isArray(data)) {
            this.data = data;
            this.totalCount = data.length;
            this.pageNumber = 1;
            this.pageSize = size;
          } else if (data && typeof data === 'object') {
            this.data = data.items ?? data.Items ?? [];
            this.totalCount = data.totalCount ?? data.TotalCount ?? 0;
            this.pageNumber = data.pageNumber ?? data.PageNumber ?? pageNumber;
            this.pageSize = data.pageSize ?? data.PageSize ?? size;
          } else {
            this.data = [];
            this.totalCount = 0;
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }
  saveData(data: Car) {
    if (data.remimages) {
      data.remimages = data.remimages.filter((img) => img != null);
    }

    if (data.deletedDocumentIds) {
      data.deletedDocumentIds = data.deletedDocumentIds.filter(
        (d) => d != null,
      );
    }

    if (!data.id) {
      this.apiService
        .post<ApiResponse<Car>>(this.typeName, this.toFormData(data))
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
        .update<
          ApiResponse<Car>
        >(this.typeName, data.id!, this.toFormData(data))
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
  toFormData(obj: any): FormData {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
      const value = obj[key];

      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          // Handle document objects {docTypeId,file}
          if (item && typeof item === 'object' && item.file instanceof File) {
            formData.append(`${key}[${index}].docTypeId`, item.docTypeId);
            formData.append(`${key}[${index}].file`, item.file);
          }
          // Handle simple File arrays
          else if (item instanceof File) {
            formData.append(key, item, item.name);
          } else {
            formData.append(`${key}[${index}]`, item);
          }
        });
      } else if (value instanceof File) {
        formData.append(key, value, value.name);
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });

    // for (const [k, v] of (formData as any).entries()) {
    //   console.log(k, v);
    // }

    return formData;
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
  onDataImported(list: any[]) {
    this.apiService
      .bulk<
        ApiResponse<Car>
      >(`${this.typeName}/bulk?EngineType=${this.engineType}&CarStatus=${this.status}&BranchId=${this.branchService.currentBranch}`, list)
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
  loadDocTypes() {
    this.apiService.getDocTypes().subscribe({
      next: (res) => {
        this.docTypes = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
