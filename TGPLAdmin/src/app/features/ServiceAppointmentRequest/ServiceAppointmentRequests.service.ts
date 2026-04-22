import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ServiceAppointmentRequest } from './ServiceAppointmentRequest.model';
import { Base } from '../../core/shared/base.model';
@Injectable({
  providedIn: 'root',
})
export class ServiceAppointmentRequestsService extends BaseHttpClientService<
  ApiResponse<ServiceAppointmentRequest[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
  getByUserId(
    userId: number | string
  ): Observable<ApiResponse<ServiceAppointmentRequest[]>> {
    return this.http
      .get<ApiResponse<ServiceAppointmentRequest[]>>(
        `${environment.apiUrl}/ServiceAppointmentRequest/byuserid/${userId}`
      )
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
        })
      );
  }
  getHistory(id: number): Observable<ApiResponse<any[]>> {
    return this.http
      .get<ApiResponse<any[]>>(
        `${environment.apiUrl}/ServiceAppointmentRequest/history/${id}`
      )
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
        })
      );
  }
  updateStatus<U>(endpoint: string): Observable<U> {
    return this.http
      .put<U>(`${environment.apiUrl}/${endpoint}`, undefined)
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
        })
      );
  }
  getAllStatuses(): Observable<ApiResponse<Base[]>> {
    return this.http
      .get<ApiResponse<Base[]>>(
        `${environment.apiUrl}/ServiceAppointmentRequest/statuses`
      )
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
        })
      );
  }
}
