import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient } from '@angular/common/http';
import { Holiday } from './holiday.model';

@Injectable({
  providedIn: 'root',
})
export class HoliService extends BaseHttpClientService<ApiResponse<Holiday[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
}
