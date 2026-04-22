import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Car, DocType } from './Car.model';
import { CarStatus } from './car-status.enum';
import { EngineType } from './car-enginetype.enum';
import { PagedResult } from '../../core/models/PagedResult';

@Injectable({
  providedIn: 'root',
})
export class CarsService extends BaseHttpClientService<ApiResponse<Car[]>> {
  constructor(http: HttpClient) {
    super(http);
  }

  /** GET cars/paged — query params match GetCarsPagedRequest (PageNumber, PageSize, CarStatus, EngineType, BranchId?, Available?). */
  getCarsPaged(
    pageNumber: number,
    pageSize: number,
    carStatus: CarStatus,
    engineType: EngineType,
    branchId?: number | null,
    available?: number | null,
  ): Observable<ApiResponse<PagedResult<Car>>> {
    let params = new HttpParams()
      .set('PageNumber', String(pageNumber))
      .set('PageSize', String(pageSize))
      .set('CarStatus', String(carStatus))
      .set('EngineType', String(engineType));
    if (branchId != null && branchId !== undefined) {
      params = params.set('BranchId', String(branchId));
    }
    if (available != null && available !== undefined) {
      params = params.set('Available', String(available));
    }
    return this.get<ApiResponse<PagedResult<Car>>>('cars/paged', params);
  }

  // getByUserId(userId: number | string): Observable<ApiResponse<Car[]>> {
  //   return this.http.get<ApiResponse<Car[]>>(
  //     `${environment.apiUrl}/cars/byuserid/${userId}`
  //   );
  // }
  getAllByStatus(
    status: CarStatus,
    engineType: EngineType,
  ): Observable<ApiResponse<Car[]>> {
    return this.http
      .get<
        ApiResponse<Car[]>
      >(`${environment.apiUrl}/cars?CarStatus=${status}&engineType=${engineType}`)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          console.error('Full error:', err); // full server + request info
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
          // You can transform or just pass it through
          return throwError(() => err);
        }),
      );
  }
  getDocTypes(): Observable<ApiResponse<DocType[]>> {
    return this.http
      .get<ApiResponse<DocType[]>>(`${environment.apiUrl}/cars/doctypes`)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          console.error('Full error:', err); // full server + request info
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
          // You can transform or just pass it through
          return throwError(() => err);
        }),
      );
  }
}
