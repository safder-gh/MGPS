import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Activity } from './Activity.model';
@Injectable({
  providedIn: 'root',
})
export class ActivitysService extends BaseHttpClientService<
  ApiResponse<Activity[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
}
