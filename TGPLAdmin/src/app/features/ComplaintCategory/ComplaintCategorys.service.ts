import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient } from '@angular/common/http';
import { ComplaintCategory } from './ComplaintCategory.model';
@Injectable({
  providedIn: 'root',
})
export class ComplaintCategorysService extends BaseHttpClientService<
  ApiResponse<ComplaintCategory[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
}
