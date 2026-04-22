import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BusinessCategory } from './BusinessCategory.model';
@Injectable({
  providedIn: 'root',
})
export class BusinessCategorysService extends BaseHttpClientService<ApiResponse<BusinessCategory[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
  getByUserId(userId: number | string): Observable<ApiResponse<BusinessCategory[]>> {
    return this.http
      .get<ApiResponse<BusinessCategory[]>>(`${environment.apiUrl}/BusinessCategory/byuserid/${userId}`)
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