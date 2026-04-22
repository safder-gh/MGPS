import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FeedBack } from './FeedBack.model';
@Injectable({
  providedIn: 'root',
})
export class FeedBacksService extends BaseHttpClientService<ApiResponse<FeedBack[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
  getByUserId(userId: number | string): Observable<ApiResponse<FeedBack[]>> {
    return this.http
      .get<ApiResponse<FeedBack[]>>(`${environment.apiUrl}/FeedBack/byuserid/${userId}`)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          console.error('Full error:', err);
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error);
          console.error('Complete Error:', err); //
          // You can transform or just pass it through
          return throwError(() => err);
        })
      );
  }
postForm<T>(typeName: string, formData: FormData): Observable<T> {
  return this.http.post<T>(`${environment.apiUrl}/${typeName}`, formData);
}

updateForm<T>(typeName: string, id: number, formData: FormData): Observable<T> {
  return this.http.put<T>(`${environment.apiUrl}/${typeName}/${id}`, formData);
}
}