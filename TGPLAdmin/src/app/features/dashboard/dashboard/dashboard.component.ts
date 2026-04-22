import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, finalize } from 'rxjs';
import { FleetService, DashboardStatisticsDto, TopCustomerDto } from '../../reports/transactions/fleet.service';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { LoadingService } from '../../../core/shared/services/loading.service';
import { DashboardSummaryComponent } from './summary/dashboard-summary.component';
import { DashboardTopCustomersComponent } from './top-customers/dashboard-top-customers.component';
import { DashboardTopPumpsComponent } from './top-pumps/dashboard-top-pumps.component';
import { DashboardRecentTransactionsComponent } from './recent-transactions/dashboard-recent-transactions.component';
import type { Trend, TopEntity, DashboardTransaction, SystemHealth } from './dashboard.models';

export type { DashboardTransaction, Trend, TopEntity, SystemHealth } from './dashboard.models';

export interface DashboardStatistics {
  totalTransactions: number;
  totalAmount: number;
}

export interface DashboardRecentTransactionsResponse {
  recentTransactions: any[];
  statistics: DashboardStatistics;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardSummaryComponent,
    DashboardTopCustomersComponent,
    DashboardTopPumpsComponent,
    DashboardRecentTransactionsComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  todayTransactionsCount = 0;
  todayTransactionsTrend: Trend = { value: 0, change: 0, changePercent: 0, isPositive: true };
  todayAmount = 0;
  todayAmountTrend: Trend = { value: 0, change: 0, changePercent: 0, isPositive: true };
  totalTransactions = 0;
  totalAmount = 0;
  activeCustomers = 0;

  recentTransactions: DashboardTransaction[] = [];
  isLoadingTransactions = false;

  topCustomers: TopEntity[] = [];
  topPumps: TopEntity[] = [];

  systemHealth: SystemHealth = { status: 'healthy', message: 'System Healthy', failureRate: 0 };

  constructor(
    private fleetService: FleetService,
    private loadingService: LoadingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadHardCodedData();
    this.loadDashboardStatistics();
    this.loadRecentTransactions();
    this.loadTopCustomersToday();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardStatistics(): void {
    this.fleetService.getDashboardStatistics()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.cdr.markForCheck())
      )
      .subscribe({
        next: (res: ApiResponse<DashboardStatisticsDto>) => {
          if (res.responseStatus !== 0 && res.data) {
            const s = res.data;
            this.todayTransactionsCount = s.todayTransactions.count;
            this.todayTransactionsTrend = { value: s.todayTransactions.count, change: s.todayTransactions.change, changePercent: s.todayTransactions.changePercent, isPositive: s.todayTransactions.isPositive };
            this.todayAmount = s.todayAmount.total;
            this.todayAmountTrend = { value: s.todayAmount.total, change: s.todayAmount.change, changePercent: s.todayAmount.changePercent, isPositive: s.todayAmount.isPositive };
            this.totalTransactions = s.totalTransactions.count;
            this.totalAmount = s.totalAmount.total;
            this.activeCustomers = s.activeCustomers.count;
          }
          this.cdr.markForCheck();
        },
        error: () => this.cdr.markForCheck(),
      });
  }

  loadRecentTransactions(): void {
    this.isLoadingTransactions = true;
    this.loadingService.show();
    this.fleetService.getRecentAdminTransactions()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoadingTransactions = false;
          this.loadingService.hide();
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (res: ApiResponse<any>) => {
          if (res.responseStatus !== 0 && res.data) {
            const data = res.data as DashboardRecentTransactionsResponse;
            if (data.recentTransactions && Array.isArray(data.recentTransactions)) {
              this.recentTransactions = data.recentTransactions.map((t: any) => {
                const card = t.embossline || t.embossLine || '';
                return {
                  transactionID: t.transactionID,
                  transactionDate: t.settlementDate || t.transactionDate || new Date().toISOString(),
                  totalAmount: t.newTotalAmount || t.totalAmount || 0,
                  newTotalAmount: t.newTotalAmount || t.totalAmount || 0,
                  embossline: card,
                  embossLine: card,
                  cardNumber: card,
                  customerName: t.customerName || 'N/A',
                  merchantName1: t.merchantName1 || 'N/A',
                  productName: t.productName || '',
                  quantity: t.quantity || 0,
                  postBalanceAmount: t.postBalanceAmount || 0,
                  transactionType: t.transactionType || '',
                  discountAmount: t.discountAmount ?? t.discount ?? 0,
                  discount: t.discount ?? t.discountAmount ?? 0,
                  earnedPoints: t.earnedPoints || 0,
                };
              });
            } else {
              this.recentTransactions = [];
            }
          } else if (res.responseStatus !== 0 && res.data && Array.isArray(res.data)) {
            this.recentTransactions = res.data.map((t: any) => {
              const card = t.embossline || t.embossLine || '';
              return {
                transactionID: t.transactionID,
                transactionDate: t.settlementDate || t.transactionDate || new Date().toISOString(),
                totalAmount: t.newTotalAmount || t.totalAmount || 0,
                newTotalAmount: t.newTotalAmount || t.totalAmount || 0,
                embossline: card,
                embossLine: card,
                cardNumber: card,
                customerName: t.customerName || 'N/A',
                merchantName1: t.merchantName1 || 'N/A',
                productName: t.productName || '',
                quantity: t.quantity || 0,
                postBalanceAmount: t.postBalanceAmount || 0,
                transactionType: t.transactionType || '',
                discountAmount: t.discountAmount ?? t.discount ?? 0,
                discount: t.discount ?? t.discountAmount ?? 0,
                earnedPoints: t.earnedPoints || 0,
              };
            });
          } else {
            this.recentTransactions = [];
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.recentTransactions = [];
          this.cdr.markForCheck();
        },
      });
  }

  loadTopCustomersToday(): void {
    this.fleetService.getTopCustomersToday()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res.responseStatus !== 0 && Array.isArray(res.data)) {
            this.topCustomers = res.data.map((d: TopCustomerDto) => this.mapTopCustomer(d));
          } else {
            this.topCustomers = [];
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.topCustomers = [];
          this.cdr.markForCheck();
        },
      });
  }

  private mapTopCustomer(d: TopCustomerDto): TopEntity {
    const value = d.value ?? d.amount ?? d.totalAmount ?? 0;
    const label = d.label ?? new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
    const trend: Trend | undefined = (d.change != null || d.changePercent != null)
      ? { value, change: d.change ?? 0, changePercent: d.changePercent ?? 0, isPositive: d.isPositive ?? true }
      : undefined;
    return { name: d.name ?? 'Unknown', value, label, trend };
  }

  loadHardCodedData(): void {
    this.topPumps = [
      { name: 'Taj-104 F/s', value: 73, label: '73 fills', trend: { value: 73, change: 15, changePercent: 25.9, isPositive: true } },
      { name: 'PSO-45', value: 52, label: '52 fills', trend: { value: 52, change: 8, changePercent: 18.2, isPositive: true } },
      { name: 'Taj-038 F/S', value: 41, label: '41 fills', trend: { value: 41, change: -3, changePercent: -6.8, isPositive: false } },
      { name: 'Taj-26', value: 28, label: '28 fills', trend: { value: 28, change: 5, changePercent: 21.7, isPositive: true } },
    ];
    this.systemHealth = { status: 'healthy', message: 'System Healthy', failureRate: 0 };
    this.cdr.markForCheck();
  }
}
