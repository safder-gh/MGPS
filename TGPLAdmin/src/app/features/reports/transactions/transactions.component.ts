import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../users/user.service';
import { VehicleService } from '../../vehicles/vehicle.service';
import { FleetService, GetFleetTransactionRequest } from './fleet.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../users/user.model';
import { Vehicle } from '../../vehicles/vehicle.model';
import { Base } from '../../../core/shared/base.model';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { Subject, takeUntil, finalize, forkJoin, catchError, of, Observable, map } from 'rxjs';
import { LoadingService } from '../../../core/shared/services/loading.service';

const currencyFormatter = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
});

export interface Fleet {
  id?: number;
  name: string;
  fleetCode: string;
  summary?: {
    fleetName: string;
    fleetCode: string;
    totalCards?: number;
    totalCardBalance?: number;
    totalPointsBalance?: number;
  };
  cards?: any[];
}

export interface Transaction {
  transactionID?: number;
  transactionDate: string;
  totalAmount: number;
  transactionType: string;
  preBalanceAmount: number;
  postBalanceAmount: number;
  paidCash: number;
  customerName: string;
  earnedPoints: number;
  newTotalAmount: number;
  embossline?: string;
  embossLine?: string;
  cardNumber?: string;
  discountAmount?: number;
  discount?: number;
  productName?: string;
  product?: string;
}

@Component({
  selector: 'app-transactions',
  imports: [CommonModule, FormsModule],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  private _selectedCustomer: User | undefined;
  private _selectedFleet: Fleet | undefined;
  private _selectedCard: Vehicle | undefined;

  customers: User[] = [];
  fleets: Fleet[] = [];
  cards: Vehicle[] = [];

  selectedCustomerId: number | null = null;
  selectedFleetId: number | null = null;
  selectedCardId: number | null = null;

  fromDate: string | null = null;
  toDate: string | null = null;
  dateRangeError: string | null = null;

  transactions: Transaction[] = [];
  allTransactions: Transaction[] = [];
  isLoadingCustomers = false;
  isLoadingFleets = false;
  isLoadingCards = false;
  isLoadingTransactions = false;
  showTransactions = false;

  constructor(
    private userService: UserService,
    private vehicleService: VehicleService,
    private fleetService: FleetService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCustomers(): void {
    this.isLoadingCustomers = true;
    this.userService.getCustomers()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoadingCustomers = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<User[]>) => {
          this.customers = res.data || [];
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message || 'Failed to load customers', 'Error');
          this.cdr.markForCheck();
        },
      });
  }

  onCustomerChange(): void {
    this.selectedFleetId = null;
    this.selectedCardId = null;
    this.fleets = [];
    this.cards = [];
    this.transactions = [];
    this.allTransactions = [];
    this.showTransactions = false;
    this._selectedCustomer = undefined;
    this._selectedFleet = undefined;
    this._selectedCard = undefined;

    if (this.selectedCustomerId === null || this.selectedCustomerId === undefined) {
      this.cdr.markForCheck();
      return;
    }
    if (this.selectedCustomerId === -1) {
      this.loadAllFleets().subscribe();
    } else {
      this.loadFleets();
    }
    this.cdr.markForCheck();
  }

  loadFleets(): void {
    if (!this.selectedCustomerId || this.selectedCustomerId === -1) return;

    this.isLoadingFleets = true;
    this.userService.getFleetsByUserId(this.selectedCustomerId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoadingFleets = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<any[]>) => {
          if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            this.fleets = res.data.map((fleetItem: any, index: number) => {
              if (fleetItem.summary) {
                return {
                  id: index + 1,
                  name: fleetItem.summary.fleetName || 'Unknown Fleet',
                  fleetCode: fleetItem.summary.fleetCode || '',
                  summary: fleetItem.summary,
                  cards: fleetItem.cards || [],
                };
              }
              return {
                id: index + 1,
                name: fleetItem.fleetName || fleetItem.name || 'Unknown Fleet',
                fleetCode: fleetItem.fleetCode || fleetItem.code || '',
                summary: fleetItem.summary,
                cards: fleetItem.cards || [],
              };
            });
          } else {
            this.fleets = [];
          }
          this._selectedFleet = undefined;
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          this.fleets = [];
          this._selectedFleet = undefined;
          if (err.status !== 404) {
            this.toastr.error(
              err.error?.message || err.message || 'Failed to load fleets',
              'Error'
            );
          }
          this.cdr.markForCheck();
        },
      });
  }

  loadAllFleets(): Observable<void> {
    if (this.customers.length === 0) {
      this.fleets = [];
      return of(undefined);
    }

    this.loadingService.show();
    this.isLoadingFleets = true;

    const fleetRequests = this.customers
      .filter(customer => customer.id !== undefined && customer.id !== null)
      .map(customer =>
        this.userService.getFleetsByUserId(customer.id!)
          .pipe(
            takeUntil(this.destroy$),
            catchError((err: HttpErrorResponse) => {
              if (err.status !== 404) {
                console.warn(`Failed to load fleets for customer ${customer.id}:`, err);
              }
              return of({
                responseStatus: 0,
                responseCode: err.status || 500,
                message: err.message || 'Failed to load fleets',
                data: []
              } as ApiResponse<any[]>);
            })
          )
      );

    if (fleetRequests.length === 0) {
      this.fleets = [];
      this.loadingService.hide();
      this.isLoadingFleets = false;
      this.cdr.markForCheck();
      return of(undefined);
    }

    return forkJoin(fleetRequests).pipe(
      takeUntil(this.destroy$),
      map((responses: ApiResponse<any[]>[]) => {
        let allFleets: Fleet[] = [];
        let fleetIdCounter = 1;

        responses.forEach((res: ApiResponse<any[]>) => {
          if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {
            const customerFleets = res.data.map((fleetItem: any) => {
              if (fleetItem.summary) {
                return {
                  id: fleetIdCounter++,
                  name: fleetItem.summary.fleetName || 'Unknown Fleet',
                  fleetCode: fleetItem.summary.fleetCode || '',
                  summary: fleetItem.summary,
                  cards: fleetItem.cards || [],
                };
              }
              return {
                id: fleetIdCounter++,
                name: fleetItem.fleetName || fleetItem.name || 'Unknown Fleet',
                fleetCode: fleetItem.fleetCode || fleetItem.code || '',
                summary: fleetItem.summary,
                cards: fleetItem.cards || [],
              };
            });
            allFleets = allFleets.concat(customerFleets);
          }
        });

        this.fleets = allFleets;
        this._selectedFleet = undefined;

        if (allFleets.length === 0) {
          this.toastr.info('No fleets found for any customers', 'Info');
        }
        this.cdr.markForCheck();
      }),
      finalize(() => {
        this.loadingService.hide();
        this.isLoadingFleets = false;
        this.cdr.markForCheck();
      }),
      catchError((err: HttpErrorResponse) => {
        this.fleets = [];
        this._selectedFleet = undefined;
        this.toastr.error(
          err.error?.message || err.message || 'Failed to load fleets from all customers',
          'Error'
        );
        this.cdr.markForCheck();
        return of(undefined);
      })
    );
  }

  onFleetChange(): void {
    this.selectedCardId = null;
    this.transactions = [];
    this.allTransactions = [];
    this.showTransactions = false;
    this._selectedFleet = undefined;
    this._selectedCard = undefined;

    if (this.selectedFleetId) {
      const selectedFleet = this._selectedFleet || this.fleets.find((f) => f.id === this.selectedFleetId);
      this._selectedFleet = selectedFleet;

      if (selectedFleet?.cards && Array.isArray(selectedFleet.cards)) {
        this.cards = selectedFleet.cards.map((card: any) => ({
          id: card.cardID || card.id || 0,
          name: card.embossName || card.cardHolderName || 'Card',
          cardNumber: card.embossLine || card.embossline || card.cardNumber || '',
          cradHolderName: card.cardHolderName || card.embossName || '',
          numberPlate: card.vehicleNumber || 'N/A',
          cusCode: card.tajCustomerCode || '',
          totalPoints: card.pointsBalance || 0,
          engineNo: card.engineNo || '',
          chasisNo: card.chasisNo || card.chassisNo || '',
        } as Vehicle));
      } else {
        this.cards = [];
      }
    } else if (this.selectedCustomerId != null && this.selectedCustomerId !== -1) {
      this.loadCards();
    }
    this.cdr.markForCheck();
  }

  loadCards(): void {
    if (this.selectedCustomerId == null || this.selectedCustomerId === -1) return;

    this.isLoadingCards = true;
    this.vehicleService.getByUserId(this.selectedCustomerId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoadingCards = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<Vehicle[]>) => {
          this.cards = res.data || [];
          this._selectedCard = undefined;
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          this.cards = [];
          this._selectedCard = undefined;
          if (err.status !== 404) {
            this.toastr.error(err.message || 'Failed to load cards', 'Error');
          }
          this.cdr.markForCheck();
        },
      });
  }

  validateDateRange(): boolean {
    this.dateRangeError = null;

    if (this.fromDate && this.toDate) {
      const from = new Date(this.fromDate);
      const to = new Date(this.toDate);

      if (to < from) {
        this.dateRangeError = 'To Date cannot be earlier than From Date';
        this.cdr.markForCheck();
        return false;
      }
    }

    return true;
  }

  onDateChange(): void {
    this.validateDateRange();
  }

  canViewTransactions(): boolean {
    const hasCustomer = this.selectedCustomerId !== null && this.selectedCustomerId !== undefined;
    const hasDateFilter = !!(this.fromDate || this.toDate);
    return hasCustomer || hasDateFilter;
  }

  viewTransactions(): void {
    if (!this.canViewTransactions()) {
      this.toastr.warning('Please select a customer or apply a date filter', 'Warning');
      return;
    }

    if (!this.validateDateRange()) {
      return;
    }
     if (
    this.selectedCustomerId === -1 &&
    !this.fromDate &&
    !this.toDate
  ) {
    this.toastr.warning("Please select date range for all customers");
    return;
  }

    const isNoCustomerSelected =
      this.selectedCustomerId === null || this.selectedCustomerId === undefined;

    if (isNoCustomerSelected) {
      this.loadTransactionsByDateOnly();
      return;
    }

    if (this.selectedCustomerId === -1 && !this.selectedFleetId) {
      this.loadTransactionsByDateOnly();
      return;
    }

    this.loadingService.show();
    this.isLoadingTransactions = true;
    this.showTransactions = true;

    const request: GetFleetTransactionRequest = {};

    if (this.selectedFleetId) {
      const selectedFleet = this._selectedFleet || this.fleets.find((f) => f.id === this.selectedFleetId);
      this._selectedFleet = selectedFleet;

      if (selectedFleet?.fleetCode) {
        request.fleetCode = selectedFleet.fleetCode;
      } else if (selectedFleet?.name) {
        request.fleetCode = selectedFleet.name;
      } else {
        this.toastr.warning('Fleet code not found. Please select a fleet.', 'Warning');
        this.loadingService.hide();
        this.isLoadingTransactions = false;
        this.cdr.markForCheck();
        return;
      }
    } else {
    }

    if (this.fromDate) request.fromDate = this.fromDate;
    if (this.toDate) request.toDate = this.toDate;

    if (this.selectedCardId) {
      const selectedCard = this._selectedCard || this.cards.find((c) => c.id === this.selectedCardId);
      this._selectedCard = selectedCard;
      if (selectedCard?.cardNumber) {
        request.embossLine = selectedCard.cardNumber;
      }
    }

    this.fleetService.getAdminTransactions(request)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loadingService.hide();
          this.isLoadingTransactions = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<Transaction[]>) => {
          if (res.responseStatus === 0) {
            this.toastr.error(res.message || 'Failed to load transactions', 'Error');
            this.transactions = [];
            this.allTransactions = [];
          } else {
            this.allTransactions = res.data || [];
            this.transactions = [...this.allTransactions]; // ✅ trust backend — no double filtering
            if (this.transactions.length === 0) {
              this.toastr.info('No transactions found for the selected criteria', 'Info');
            } else {
              this.toastr.success(`Loaded ${this.transactions.length} transactions`, 'Success');
            }
          }
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(
            err.error?.message || err.message || 'Failed to load transactions',
            'Error'
          );
          this.transactions = [];
          this.allTransactions = [];
          this.cdr.markForCheck();
        },
      });
  }

  loadTransactionsByDateOnly(): void {
    this.loadingService.show();
    this.isLoadingTransactions = true;
    this.showTransactions = true;

    const request: GetFleetTransactionRequest = {};
    if (this.fromDate) request.fromDate = this.fromDate;
    if (this.toDate) request.toDate = this.toDate;

    this.fleetService.getAdminTransactions(request)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loadingService.hide();
          this.isLoadingTransactions = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<Transaction[]>) => {
          if (res.responseStatus === 0) {
            this.toastr.error(res.message || 'Failed to load transactions', 'Error');
            this.transactions = [];
            this.allTransactions = [];
          } else {
            this.allTransactions = res.data || [];
            this.transactions = [...this.allTransactions]; // ✅ trust backend — no double filtering
            if (this.transactions.length === 0) {
              this.toastr.info('No transactions found for the selected date range', 'Info');
            } else {
              this.toastr.success(`Loaded ${this.transactions.length} transactions`, 'Success');
            }
          }
          this.cdr.markForCheck();
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(
            err.error?.message || err.message || 'Failed to load transactions',
            'Error'
          );
          this.transactions = [];
          this.allTransactions = [];
          this.cdr.markForCheck();
        },
      });
  }

  getSelectedCustomer(): User | undefined {
    if (this.selectedCustomerId === -1 || !this.selectedCustomerId) {
      return undefined;
    }
    if (!this._selectedCustomer || this._selectedCustomer.id !== this.selectedCustomerId) {
      this._selectedCustomer = this.customers.find((c) => c.id === this.selectedCustomerId);
    }
    return this._selectedCustomer;
  }

  getSelectedFleet(): Fleet | undefined {
    if (!this._selectedFleet || this._selectedFleet.id !== this.selectedFleetId) {
      this._selectedFleet = this.fleets.find((f) => f.id === this.selectedFleetId);
    }
    return this._selectedFleet;
  }

  getSelectedCard(): Vehicle | undefined {
    if (!this._selectedCard || this._selectedCard.id !== this.selectedCardId) {
      this._selectedCard = this.cards.find((c) => c.id === this.selectedCardId);
    }
    return this._selectedCard;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatCurrency(amount: number): string {
    return currencyFormatter.format(amount);
  }

  trackByCustomerId(index: number, customer: User): number | undefined {
    return customer.id;
  }

  trackByFleetId(index: number, fleet: Fleet): number | undefined {
    return fleet.id;
  }

  trackByCardId(index: number, card: Vehicle): number | undefined {
    return card.id;
  }

  trackByTransactionId(index: number, transaction: Transaction): number | undefined {
    return transaction.transactionID || index;
  }

  getStatusClass(status: string): string {
    const statusLower = status.toLowerCase();
    if (statusLower === 'completed') return 'badge bg-success';
    if (statusLower === 'pending') return 'badge bg-warning';
    if (statusLower === 'failed' || statusLower === 'cancelled') return 'badge bg-danger';
    return 'badge bg-secondary';
  }

  getTotalAmount(): number {
    return this.transactions.reduce((sum, t) => sum + (t.newTotalAmount || t.totalAmount || 0), 0);
  }
}