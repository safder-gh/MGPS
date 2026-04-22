import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { User } from './user.model';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiResponse } from '../../core/models/ApiResponse';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService extends BaseHttpClientService<ApiResponse<User[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
  getByRoleId(
    endpoint: string,
    roleId: number | string
  ): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(
      `${environment.apiUrl}/${endpoint}/${roleId}`
    );
  }
  getByBranchId(branchId: number): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(
      `${environment.apiUrl}/user/bybranch/${branchId}`
    );
  }
  getCustomers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(
      `${environment.apiUrl}/User/customers`
    );
  }
  resetPassword<T>(id: number, headers?: HttpHeaders): Observable<T> {
    return this.http
      .post<T>(`${environment.apiUrl}/user/passwordreset/${id}`, { headers })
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
  getCustomerById(id: number): Observable<ApiResponse<User>> {
    // Try /User/customer/ first (matching getCustomers pattern)
    // If this doesn't work, try /user/customer/ or /customer/ based on your controller route
    return this.http.get<ApiResponse<User>>(
      `${environment.apiUrl}/User/customer/${id}`
    ).pipe(
      catchError((err: HttpErrorResponse) => {
        console.error('Full error:', err);
        console.error('HTTP Status:', err.status);
        console.error('Status Text:', err.statusText);
        console.error('URL:', err.url);
        console.error('Error Body:', err.error);
        return throwError(() => err);
      })
    );
  }

  getFleetsByUserId(userId: number): Observable<ApiResponse<any[]>> {
    // API returns ApiResponse with data array
    return this.http.get<ApiResponse<any[]>>(
      `${environment.apiUrl}/Fleet/admin/fleets/${userId}`
    ).pipe(
      catchError((err: HttpErrorResponse) => {
        console.error('Full error:', err);
        console.error('HTTP Status:', err.status);
        console.error('Status Text:', err.statusText);
        console.error('URL:', err.url);
        console.error('Error Body:', err.error);
        return throwError(() => err);
      })
    );
  }
}
