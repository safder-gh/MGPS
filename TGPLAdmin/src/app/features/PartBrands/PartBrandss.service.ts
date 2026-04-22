import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PartBrands } from './PartBrands.model';
@Injectable({
  providedIn: 'root',
})
export class PartBrandssService extends BaseHttpClientService<
  ApiResponse<PartBrands[]>
> {
  constructor(http: HttpClient) {
    super(http);
  }
}
