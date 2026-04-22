import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Part } from './Part.model';

@Injectable({
  providedIn: 'root',
})
export class PartService extends BaseHttpClientService<ApiResponse<Part[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
}
