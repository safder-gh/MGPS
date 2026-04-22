import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/ApiResponse';
import { Base } from '../../core/shared/base.model';

@Injectable({
  providedIn: 'root',
})
export class EnquiryTypesService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private toBase(raw: any): Base {
    return {
      ...raw,
      id: raw?.id ?? raw?.Id,
      name: raw?.name ?? raw?.Name ?? '',
    };
  }

  /** GET .../types - returns list of { id, name } from enum (adjust path if your controller is different) */
  getAllTypes(): Observable<ApiResponse<Base[]>> {
    return this.http
      .get<ApiResponse<unknown>>(`${this.baseUrl}/Feedback/categories`)
      .pipe(
        map((res) => ({
          ...res,
          data: Array.isArray(res.data) ? res.data.map((x) => this.toBase(x)) : [],
        })),
        catchError((err: HttpErrorResponse) => throwError(() => err))
      );
  }
}
