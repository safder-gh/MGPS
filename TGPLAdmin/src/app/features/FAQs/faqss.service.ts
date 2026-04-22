import { Injectable } from '@angular/core';
import { BaseHttpClientService } from '../../core/services/base-http-client.service';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FAQs } from './faqs.model';
@Injectable({
  providedIn: 'root',
})
export class FAQssService extends BaseHttpClientService<ApiResponse<FAQs[]>> {
  constructor(http: HttpClient) {
    super(http);
  }
}
