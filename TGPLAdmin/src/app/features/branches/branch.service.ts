import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, Subject, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Branch } from './branch.model';

@Injectable({
  providedIn: 'root',
})
export class BranchService extends BaseHttpClientService<
  ApiResponse<Branch[]>
> {
  branchChangeSubject: Subject<number>;
  constructor(http: HttpClient) {
    super(http);
    this.branchChangeSubject = new Subject<number>();
    this.branchChangeSubject.subscribe((res) => {
      this.currentBranch = res;
    });
  }
  currentBranch!: number;
  getByUserId(userId: number | string): Observable<ApiResponse<Branch[]>> {
    return this.http
      .get<ApiResponse<Branch[]>>(
        `${environment.apiUrl}/branch/byuserid/${userId}`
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
