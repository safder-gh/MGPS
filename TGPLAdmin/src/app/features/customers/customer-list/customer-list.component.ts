import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { FormsModule } from '@angular/forms';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { CustomerFormComponent } from '../customer-form/customer-form.component';
import { User } from '../../users/user.model';
import { UserService } from '../../users/user.service';
import { GenericViewComponent } from '../../../core/shared/generic-view/generic-view.component';
import { FormField } from '../../../core/shared/form-field.model';
import { VehicleService } from '../../vehicles/vehicle.service';
import { PointsServices } from '../../Points/Points.service';

declare var $: any;
@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.css',
  imports: [
    ModalComponent,
    FormsModule,
    GenericListComponent,
    CustomerFormComponent,
    GenericViewComponent,
  ],
})
export class CustomerListComponent implements GenericListConfig<User> {
  typeName: string = 'user';
  title: string = 'Customers';
  data: User[] = [];
  ViewFields: FormField<any>[] = [];
  ViewModel: any;
  selectedData: User = {
    membership: '',
    id: 0,
    coins: 0,
    points: 0,
    email: '',
    city: '',
    referralCode: '',
    name: '',
    userFriendlyName: '',
    address: '',
    cityId: 0,
    needToPasswordChange: false,
    hasGlobalAccess: false,
    branches: [],
    routes: [],
    roles: [],
    addedOn: '',
  } as const;
  readonly columns: ColumnDef<User>[] = [
     { field: 'name', caption: 'Cell Number', enableSearch: true },
    { field: 'userFriendlyName', caption: 'Name', enableSearch: true },   
    { field: 'points', caption: 'Points', enableSearch: false },
    { field: 'coins', caption: 'Coins', enableSearch: false },
    { field: 'balance', caption: 'Wallet Balance', enableSearch: false },
    {
      field: 'addedOn',
      caption: 'Registeration Date',
      enableSearch: true,
    },
     { field: 'referralCode', caption: 'Referral Code', enableSearch: true },
  ];
  constructor(
    private apiService: UserService,
    private vehicleService: VehicleService,
    private pointsService: PointsServices,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }

  actions: GenericActions<User>[] = [
    {
      label: 'View',
      icon: 'bi bi-eye',
      class: 'btn btn-sm btn-outline-info flex-fill',
      eventName: 'view',
    },
    // Uncomment other actions as needed:
    // {
    //   label: 'Edit',
    //   icon: 'bi bi-pencil',
    //   class: 'btn btn-sm btn-outline-primary flex-fill',
    //   eventName: 'edit',
    // },
    // {
    //   label: 'Vehicles',
    //   icon: 'bi bi-car-front',
    //   class: 'btn btn-sm btn-outline-primary flex-fill',
    //   eventName: 'vehicles',
    // },
    // {
    //   label: 'Points',
    //   icon: 'bi bi-currency-dollar',
    //   class: 'btn btn-sm btn-outline-primary flex-fill',
    //   eventName: 'points',
    // },
    // {
    //   label: 'Reset Password',
    //   icon: 'bi bi-gear',
    //   class: 'btn btn-sm btn-outline-primary flex-fill',
    //   eventName: 'reset',
    // },
    // {
    //   label: 'Delete',
    //   icon: 'bi bi-trash',
    //   class: 'btn btn-sm btn-outline-danger flex-fill',
    //   eventName: 'delete',
    // },
  ];

  handleAction(event: { action: string; item: User }) {
    if (event.action == 'edit') {
      this.onEdit(event.item.id!);
    } else if (event.action == 'view') {
      this.viewCustomer(event.item.id!);
    } else if (event.action == 'delete') {
      this.onDelete(event.item.id!);
    } else if (event.action == 'reset') {
      this.onReset(event.item.id!);
    } else if (event.action == 'vehicles') {
      // Handle vehicles action if needed
      // if (event.item.registeredVehicle! > 0) {
      //   this.ViewFields = [
      //     {
      //       key: 'numberPlate',
      //       label: 'Vehicle',
      //       type: 'text',
      //       heading: true,
      //       urlProps: { url: '/transactions', key: 'cardNumber' },
      //     },
      //     // ... other fields
      //   ];
      //   this.vehicleService.getByUserId(event.item.id!).subscribe({
      //     next: (res) => {
      //       this.ViewModel = (res.data as any).map((c: any) => c.card);
      //       $('#detailDataModal').modal('show');
      //     },
      //     error: (err: HttpErrorResponse) => {
      //       this.toastr.error(err.message, 'Error');
      //     },
      //   });
      // } else {
      //   this.toastr.info('No vehicle registered yet.');
      // }
    } else if (event.action == 'points') {
      this.ViewFields = [
        { key: 'transactionDate', label: 'Transaction Date', type: 'text' },
        { key: 'totalAmount', label: 'Total Amount', type: 'text' },
        { key: 'preBalanceAmount', label: 'Pre Balance Amount', type: 'text' },
        {
          key: 'postBalanceAmount',
          label: 'Post Balance Amount',
          type: 'text',
        },
        { key: 'transactionType', label: 'Transaction Type', type: 'text' },
        { key: 'embossLine', label: 'embossLine', type: 'text' },
        {
          key: 'vehicleNumber',
          label: 'Vehicle',
          type: 'text',
          heading: true,
          urlProps: { url: '/transactions', key: 'embossLine' },
        },
        { key: 'invoiceNo', label: 'invoice No', type: 'text' },
      ];
      this.pointsService.getHistory(event.item.id!).subscribe({
        next: (res) => {
          this.ViewModel = ((res as any).data as any).pointHistory;
          $('#detailDataModal').modal('show');
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
    }
  }

  viewCustomer(id: number) {
    // Define which fields to display in the view - ALL fields from API response
    this.ViewFields = [
     // { key: 'id', label: 'ID', type: 'text' },
      { key: 'name', label: 'Cell Number', type: 'text' },
      { key: 'userFriendlyName', label: 'Name', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      //{ key: 'cityId', label: 'City ID', type: 'text' },
      { key: 'city', label: 'City', type: 'text' },
      { key: 'balance', label: 'Wallet Balance', type: 'text' },
     // { key: 'walletId', label: 'Wallet ID', type: 'text' },
      { key: 'points', label: 'Points', type: 'text' },
      { key: 'coins', label: 'Coins', type: 'text' },
      { key: 'referralCode', label: 'Referral Code', type: 'text' },
      { key: 'membership', label: 'Membership', type: 'text' },
      //{ key: 'hasGlobalAccess', label: 'Has Global Access', type: 'text' },
    //  { key: 'needToPasswordChange', label: 'Need Password Change', type: 'text' },
     // { key: 'isFleetManager', label: 'Is Fleet Manager', type: 'text' },
     // { key: 'isCorporateCardHolder', label: 'Is Corporate Card Holder', type: 'text' },
      { key: 'addedOn', label: 'Registration Date', type: 'text' },
      // Note: roles, branches, routes are arrays - they will be displayed as JSON strings
     // { key: 'roles', label: 'Roles', type: 'text' },
     // { key: 'branches', label: 'Branches', type: 'text' },
     // { key: 'routes', label: 'Routes', type: 'text' },
    ];

    // Call the API
    this.apiService.getCustomerById(id).subscribe({
      next: (res) => {
        if (res.responseStatus === 0) {
          this.toastr.error(res.message, 'Error');
        } else {
          this.ViewModel = res.data; // Set the data to display
          $('#detailDataModal').modal('show'); // Show the modal
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  onReset(id: number) {
    this.apiService.resetPassword<ApiResponse<User>>(id).subscribe({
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
        console.error('Error Body:', err.error);
        console.error('Complete Error:', err);
      },
    });
  }

  onDelete(id: number) {
    this.apiService.delete<ApiResponse<User>>(this.typeName, id).subscribe({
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
        console.error('Error Body:', err.error);
        console.error('Complete Error:', err);
      },
    });
  }

  loadData() {
    this.apiService.getCustomers().subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }

  onEdit(id: number) {
    this.selectedData = this.data.filter((u) => u.id == id)[0];
    $('#editDataModal').modal('show');
  }

  saveData(data: User) {
    if (!(data.branches.length > 0)) {
      this.toastr.error('Select atleast one branch.');
      return;
    }
    if (!(data.roles.length > 0)) {
      this.toastr.error('Select atleast one role.');
      return;
    }
    if (!data.id) {
      this.apiService
        .post<ApiResponse<User>>(`${this.typeName}/byadmin`, data)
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
            console.error('Error Body:', err.error);
            console.error('Complete Error:', err);
          },
        });
    } else {
      this.apiService
        .update<ApiResponse<User>>(`${this.typeName}/byadmin`, data.id!, data!)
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
            console.error('Error Body:', err.error);
            console.error('Complete Error:', err);
          },
        });
    }
  }

  onAddNew() {
    this.selectedData = {
      membership: '',
      id: 0,
      coins: 0,
      points: 0,
      email: '',
      city: '',
      referralCode: '',
      name: '',
      userFriendlyName: '',
      address: '',
      cityId: 0,
      needToPasswordChange: false,
      hasGlobalAccess: false,
      branches: [],
      routes: [],
      roles: [],
      addedOn: '',
    } as const;
    $('#editDataModal').modal('show');
  }

  onCancel() {
    $('#editDataModal').modal('hide');
  }

  OnCencelDeatil() {
    $('#detailDataModal').modal('hide');
  }
}
