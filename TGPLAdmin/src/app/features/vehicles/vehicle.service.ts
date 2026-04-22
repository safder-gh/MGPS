import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';

import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiResponse } from '../../core/models/ApiResponse';
import { environment } from '../../../environments/environment';
import { Vehicle } from './vehicle.model';

@Injectable({
  providedIn: 'root',
})
export class VehicleService extends BaseHttpClientService<
  ApiResponse<Vehicle[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }

  getByUserId(userId: number): Observable<ApiResponse<Vehicle[]>> {
    return this.http.get<ApiResponse<Vehicle[]>>(
      `${environment.apiUrl}/numberplates/byadmin/getall/${userId}`
    );
  }
}
