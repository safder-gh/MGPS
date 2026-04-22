import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Complaint } from './Complaint.model';
import { Base } from '../../core/shared/base.model';
@Injectable({
  providedIn: 'root',
})
export class ComplaintsService extends BaseHttpClientService<
  ApiResponse<Complaint[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
  getByUserId(userId: number | string): Observable<ApiResponse<Complaint[]>> {
    return this.http
      .get<ApiResponse<Complaint[]>>(
        `${environment.apiUrl}/Complaint/byuserid/${userId}`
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
  updateByAdmin<U>(
    id: number | string,
    body: any
  ): Observable<ApiResponse<Complaint[]>> {
    return this.http
      .put<ApiResponse<Complaint[]>>(
        `${environment.apiUrl}/Complaint/byadmin/${id}`,
        body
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
  getAllComplaintStatuses(): Observable<ApiResponse<Base[]>> {
    return this.http
      .get<ApiResponse<Base[]>>(
        `${environment.apiUrl}/Complaint/getcomplaintstatuses`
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
  getAllStatuses(): Observable<ApiResponse<Base[]>> {
    return this.http
      .get<ApiResponse<Base[]>>(`${environment.apiUrl}/Complaint/statuses`)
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
      .get<ApiResponse<any[]>>(`${environment.apiUrl}/Complaint/history/${id}`)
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
