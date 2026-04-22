import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/ApiResponse';
import { EmailMatrix } from './email-matrix.model';

export interface AddEmailMatrixRequest {
  to: string;
  cc?: string;
  bcc?: string;
  emailType: number;
  categoryId?: number;
}

interface AddEmailMatrixRequestBody {
  To: string;
  CC?: string;
  BCC?: string;
  EmailType: number;
  CategoryId?: number;
}

/** API may return PascalCase; normalize to EmailMatrix */
function toEmailMatrix(raw: any): EmailMatrix | null {
  if (raw == null) return null;
  return {
    id: raw.id ?? raw.Id,
    to: raw.to ?? raw.To ?? '',
    cc: raw.cc ?? raw.CC,
    bcc: raw.bcc ?? raw.BCC,
    emailType: raw.emailType ?? raw.EmailType,
    categoryId: raw.categoryId ?? raw.CategoryId,
    name: raw.name ?? raw.Name ?? '',
  };
}

@Injectable({
  providedIn: 'root',
})
export class EmailMatrixService {
  private readonly baseUrl = `${environment.apiUrl}/EmailMatrix`;

  constructor(private http: HttpClient) {}

  getByCategoryIdAndType(
    categoryId: number | null | undefined,
    emailType: number
  ): Observable<ApiResponse<EmailMatrix | null>> {
    const params: Record<string, string> = {
      emailType: emailType.toString(),
    };
    if (categoryId != null && categoryId !== undefined) {
      params['categoryId'] = categoryId.toString();
    }
    return this.http
      .get<ApiResponse<unknown>>(`${this.baseUrl}/getbyCategoryIdAndType`, {
        params,
      })
      .pipe(
        map((res) => ({
          ...res,
          data: toEmailMatrix(res.data),
        })),
        catchError((err: HttpErrorResponse) => throwError(() => err))
      );
  }

  create(request: AddEmailMatrixRequest): Observable<ApiResponse<unknown>> {
    const body: AddEmailMatrixRequestBody = {
      To: request.to,
      EmailType: request.emailType,
    };
    if (request.cc?.trim()) body.CC = request.cc.trim();
    if (request.bcc?.trim()) body.BCC = request.bcc.trim();
    if (request.categoryId != null && request.categoryId !== undefined) {
      body.CategoryId = request.categoryId;
    }
    return this.http
      .post<ApiResponse<unknown>>(this.baseUrl, body)
      .pipe(catchError((err: HttpErrorResponse) => throwError(() => err)));
  }
}
