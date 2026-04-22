import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DashboardCover } from './DashboardCover.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardCoverService extends BaseHttpClientService<
  ApiResponse<DashboardCover[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
}
