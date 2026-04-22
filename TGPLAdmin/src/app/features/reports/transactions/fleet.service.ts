import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { BaseHttpClientService } from '../../../core/services/base-http-client.service';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiResponse } from '../../../core/models/ApiResponse';
import { environment } from '../../../../environments/environment';

export interface GetFleetTransactionRequest {
  fleetCode?: string;
  fromDate?: Date | string;
  toDate?: Date | string;
  merchantId?: number;
  productId?: number;
  embossLine?: string;
}

export interface DashboardStatisticsDto {
  todayTransactions: TodayTransactionsDto;
  todayAmount: TodayAmountDto;
  activeCustomers: ActiveCustomersDto;
  totalTransactions: TotalTransactionsDto;
  totalAmount: TotalAmountDto;
}

export interface TodayTransactionsDto {
  count: number;
  yesterdayCount: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
}

export interface TodayAmountDto {
  total: number;
  yesterdayTotal: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
}

export interface ActiveCustomersDto {
  count: number;
  description: string;
}

export interface TotalTransactionsDto {
  count: number;
  yesterdayCount: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
}

export interface TotalAmountDto {
  total: number;
  yesterdayTotal: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class FleetService extends BaseHttpClientService<ApiResponse<any[]>> {
  constructor(http: HttpClient) {
    super(http);
  }

  private formatLocalDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  getAdminTransactions(
    request: GetFleetTransactionRequest
  ): Observable<ApiResponse<any[]>> {
    let params = new HttpParams();

    if (request.fleetCode) {
      params = params.set('FleetCode', request.fleetCode.trim());
    }

    if (request.fromDate) {
      const fromDateStr =
        request.fromDate instanceof Date
          ? this.formatLocalDate(request.fromDate)
          : request.fromDate; // already "YYYY-MM-DD" string from <input type="date">
      params = params.set('FromDate', fromDateStr);
    }

    if (request.toDate) {
      const toDateStr =
        request.toDate instanceof Date
          ? this.formatLocalDate(request.toDate)
          : request.toDate; // already "YYYY-MM-DD" string from <input type="date">
      params = params.set('ToDate', toDateStr);
    }

    if (request.merchantId !== undefined && request.merchantId !== null) {
      params = params.set('MerchantId', request.merchantId.toString());
    }
    if (request.productId !== undefined && request.productId !== null) {
      params = params.set('ProductId', request.productId.toString());
    }
    if (request.embossLine) {
      params = params.set('EmbossLine', request.embossLine.trim());
    }

    const url = `${environment.apiUrl}/Fleet/admin/transactions`;

    return this.http
      .get<ApiResponse<any[]>>(url, { params })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  getRecentAdminTransactions(): Observable<ApiResponse<any>> {
    const url = `${environment.apiUrl}/Fleet/admin/transactions/recent`;

    return this.http
      .get<ApiResponse<any>>(url)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  getDashboardStatistics(): Observable<ApiResponse<DashboardStatisticsDto>> {
    const url = `${environment.apiUrl}/Dashboard/admin/dashboard/statistics`;

    return this.http
      .get<ApiResponse<DashboardStatisticsDto>>(url)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  getTopCustomersToday(): Observable<ApiResponse<TopCustomerDto[]>> {
    const url = `${environment.apiUrl}/Dashboard/admin/dashboard/top-customers-today`;

    return this.http
      .get<ApiResponse<TopCustomerDto[]>>(url)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }
}

export interface TopCustomerDto {
  name?: string;
  value?: number;
  amount?: number;
  totalAmount?: number;
  label?: string;
  change?: number;
  changePercent?: number;
  isPositive?: boolean;
}