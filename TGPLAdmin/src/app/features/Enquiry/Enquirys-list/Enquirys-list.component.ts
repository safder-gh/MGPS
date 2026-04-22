import { Component, inject, OnInit } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { EnquirysService } from '../Enquirys.service';
import { ToastrService } from 'ngx-toastr';
import { EnquiryFormComponent } from '../Enquiry-form/Enquiry-form.component';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { UserService } from '../../users/user.service';
import { Enquiry } from '../Enquiry.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { FormField } from '../../../core/shared/form-field.model';
import { Base } from '../../../core/shared/base.model';
import { GenericViewComponent } from '../../../core/shared/generic-view/generic-view.component';
import { EnquiryType } from '../enquiry-type.enum';
import { CarsService } from '../../Car/Cars.service';
import { PartService } from '../../Part/Part.service';
declare var $: any;
@Component({
  selector: 'app-Enquirys-list',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    EnquiryFormComponent,
    GenericViewComponent,
  ],
  templateUrl: './Enquirys-list.component.html',
  styleUrl: './Enquirys-list.component.css',
})
export class EnquirysListComponent
  implements GenericListConfig<Enquiry>, OnInit
{
  authService: AuthService = inject(AuthService);
  userService: UserService = inject(UserService);
  carService: CarsService = inject(CarsService);
  partService: PartService = inject(PartService);
  constructor(
    private apiService: EnquirysService,
    private toastr: ToastrService
  ) {}
  ngOnInit(): void {
    this.loadAlStatuses();
    this.loadData();
  }
  statuses: Base[] = [];
  typeName: string = 'Enquiry';
  title: string = 'Enquiries';
  defaultValues: { key: string; value: string }[] | undefined = [
    { key: 'statusId', value: '0' },
  ];
  ViewFields: FormField<any>[] = [];
  ViewModel: any;
  filters: FormField<Enquiry>[] = [
    {
      key: 'statusId',
      label: 'Status',
      type: 'select',
      options: this.statuses,
      selectInfo: {
        displayField: 'name',
        valueField: 'id',
        selectedOption: 0,
      },
      required: true,
    },
  ];
  columns: ColumnDef<Enquiry>[] = [
    { field: 'enquiryType', caption: 'Enquiry Type', enableSearch: true },
    { field: 'documentNumber', caption: 'Ref#', enableSearch: true },
    {
      field: 'customer',
      caption: 'Customer',
      fieldType: 'popover',
      popover: {
        caption: '<i class="bi bi-person-fill"></i>',
        entity: 'customer',
        headerField: 'userFriendlyName',
        fields: ['email', 'name', 'address', 'city'],
      },
      enableSearch: true,
    },
    { field: 'query', caption: 'Query', enableSearch: true },
    { field: 'status', caption: 'Status', enableSearch: true },
    { field: 'addedOn', caption: 'Date Added', enableSearch: true },
  ];

  actions: GenericActions<Enquiry>[] = [
    {
      label: 'Edit',
      icon: 'bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'edit',
    },
    {
      label: 'View',
      icon: 'bi bi-binoculars',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'view',
    },
    {
      label: 'History',
      icon: 'bi bi-hourglass',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      eventName: 'history',
    },
  ];
  loadHistory(id: number) {
    this.ViewFields = [
      {
        key: 'oldStatus',
        label: 'Old Status',
        type: 'text',
      },
      {
        key: 'newStatus',
        label: 'New Status',
        type: 'text',
      },
      {
        key: 'remarks',
        label: 'Notes',
        type: 'text',
      },
    ];
    this.apiService.getHistory(id).subscribe({
      next: (res) => {
        this.ViewModel = (res as any).data;
        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  handleAction(event: { action: string; item: Enquiry }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'view') {
      const entity: Enquiry = this.data.filter(
        (u) => u.id == event.item.id!
      )[0];
      if (entity.entityId) {
        if (entity.enquiryTypeId == EnquiryType.NEWCARS) {
          this.getNewCars(entity.entityId);
        } else if (entity.enquiryTypeId == EnquiryType.OLDCARS) {
          this.getUsedCars(entity.entityId);
        } else if (entity.enquiryTypeId == EnquiryType.BIKES) {
          this.getBikes(entity.entityId);
        } else if (entity.enquiryTypeId == EnquiryType.PARTS) {
          this.getPart(entity.entityId);
        }
      }
    } else if (event.action == 'history') {
      this.loadHistory(event.item.id!);
    }
  }
  private getNewCars(id: number) {
    this.ViewFields = [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
      { key: 'engineType', label: 'EngineType', type: 'hidden' },
      { key: 'registrationNumber', label: '', type: 'hidden' },
      { key: 'make', label: 'Make', type: 'hidden' },
      {
        key: 'taxForFiler',
        label: 'Tax For Filer',
        type: 'number',
      },
      {
        key: 'taxForNoneFiler',
        label: 'Tax For None Filer',
        type: 'number',
      },
      {
        key: 'description',
        label: 'Description',
        type: 'text',
      },
      {
        key: 'price',
        label: 'Price',
        type: 'number',
      },
      {
        key: 'remarks',
        label: 'Remarks',
        type: 'text',
      },
    ];
    this.carService.getById('cars', id).subscribe({
      next: (res) => {
        this.ViewModel = res.data;
        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  private getUsedCars(id: number) {
    this.ViewFields = [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
      { key: 'engineType', label: 'EngineType', type: 'hidden' },
      { key: 'make', label: 'Make', type: 'hidden' },
      {
        key: 'model',
        label: 'Vehicle Model',
        type: 'select',
      },
      {
        key: 'year',
        label: 'Year',
        type: 'select',
      },
      {
        key: 'description',
        label: 'Description',
        type: 'text',
        required: true,
      },
      {
        key: 'price',
        label: 'Price',
        type: 'number',
        required: true,
      },
      {
        key: 'mileage',
        label: 'Mileage',
        type: 'number',
        required: true,
      },
      {
        key: 'registerationDate',
        label: 'Registeration Date',
        type: 'date',
        required: true,
      },
      {
        key: 'registerationNumber',
        label: 'Registeration Number',
        type: 'text',
        required: true,
      },
      {
        key: 'RegisterationCity',
        label: 'Registeration City',
        type: 'select',
      },
      {
        key: 'Branch',
        label: 'Branch',
        type: 'select',
      },
      {
        key: 'isAvailable',
        label: 'Available',
        type: 'checkbox',
      },
      {
        key: 'remarks',
        label: 'Remarks',
        type: 'text',
      },
    ];
    this.carService.getById('cars', id).subscribe({
      next: (res) => {
        this.ViewModel = res.data;
        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  private getBikes(id: number) {
    this.ViewFields = [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'carStatus', label: 'CarStatus', type: 'hidden' },
      { key: 'engineType', label: 'EngineType', type: 'hidden' },
      { key: 'make', label: 'Make', type: 'hidden' },
      {
        key: 'description',
        label: 'Description',
        type: 'text',
        required: true,
      },
      { key: 'price', label: 'Price', type: 'number', required: true },
      {
        key: 'isAvailable',
        label: 'Available',
        type: 'checkbox',
      },
      {
        key: 'remarks',
        label: 'Remarks',
        type: 'text',
      },
    ];
    this.carService.getById('cars', id).subscribe({
      next: (res) => {
        this.ViewModel = res.data;
        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  private getPart(id: number) {
    this.ViewFields = [
      { key: 'id', label: '', type: 'hidden' },
      { key: 'name', label: 'Title', type: 'text', required: true },
      {
        key: 'stockQuantity',
        label: 'Stock Quantity',
        type: 'number',
        required: true,
        allowedZero: true,
      },
      { key: 'sku', label: 'Stock Keeping Unit', type: 'text' },
      { key: 'price', label: 'Price', type: 'number', required: true },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
      },

      {
        key: 'images',
        label: 'Images',
        type: 'fileupload',
        options: [],
      },
      { key: 'available', label: 'Available', type: 'checkbox' },
    ];
    this.partService.getById('parts', id).subscribe({
      next: (res) => {
        this.ViewModel = res.data;
        $('#detailDataModal').modal('show');
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  data: Enquiry[] = [];
  selectedData: Enquiry = {
    status: '',
    statusId: 0,
    query: '',
    name: '',
    routes: [],
    users: [],
  } as const;
  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }
  onDelete(id: number) {}
  onAddNew() {
    this.selectedData = {
      status: '',
      statusId: 0,
      query: '',
      name: '',
      routes: [],
      users: [],
    } as const;
    $('#editDataModal').modal('show');
  }
  loadData() {
    let query: string = '';
    if (this.defaultValues) {
      query = this.defaultValues
        .map(
          (p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`
        )
        .join('&');
    }
    this.apiService
      .getAll(query == '' ? this.typeName : this.typeName + '?' + query)
      .subscribe({
        next: (res) => {
          this.data = res.data;
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }

  saveData(data: Enquiry) {
    this.apiService
      .update<ApiResponse<Enquiry>>(this.typeName, data.id!, data!)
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
  }
  loadAlStatuses() {
    this.apiService.getAllStatuses().subscribe({
      next: (res) => {
        this.statuses = res.data;
        this.filters[
          this.filters.findIndex((item) => item['key'] === 'statusId')
        ].options = this.statuses;
        this.defaultValues = [{ key: 'statusId', value: '0' }];
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
  onCancel() {
    $('#editDataModal').modal('hide');
  }
  onFiltered(filtered: { key: string; value: string }[]) {
    this.defaultValues = filtered;
    this.loadData();
  }
  OnCencelDeatil() {
    $('#detailDataModal').modal('hide');
  }
}
