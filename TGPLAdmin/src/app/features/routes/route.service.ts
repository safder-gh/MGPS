import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Route } from './route.model';
import { ApiResponse } from '../../core/models/ApiResponse';
import { environment } from '../../../environments/environment';
import { catchError, Observable, Subject, throwError } from 'rxjs';
import { WebApiPermissions } from '../../core/shared/generic-webapi-permission/permission.model';

@Injectable({
  providedIn: 'root',
})
export class RouteService extends BaseHttpClientService<ApiResponse<Route[]>> {
  routesChangeSubject: Subject<boolean>;
  constructor(http: HttpClient) {
    super(http);
    this.routesChangeSubject = new Subject<boolean>();
  }
  allowedRoutes: Route[] = [];
  getByRoleId(roleId: number | string): Observable<ApiResponse<Route[]>> {
    return this.http
      .get<
        ApiResponse<Route[]>
      >(`${environment.apiUrl}/route/byroleid/${roleId}`)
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
  getByUserId(userId: number | string): Observable<ApiResponse<Route[]>> {
    return this.http
      .get<
        ApiResponse<Route[]>
      >(`${environment.apiUrl}/route/byuserid/${userId}`)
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
  getAllWebApiPermissions(): Observable<ApiResponse<WebApiPermissions[]>> {
    return this.http
      .get<
        ApiResponse<WebApiPermissions[]>
      >(`${environment.apiUrl}/route/permissions`)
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
  getAllWebApiPermissionsByRoleId(
    roleId: number | string,
  ): Observable<ApiResponse<WebApiPermissions[]>> {
    return this.http
      .get<
        ApiResponse<WebApiPermissions[]>
      >(`${environment.apiUrl}/route/permissions?roleId=${roleId}`)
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
