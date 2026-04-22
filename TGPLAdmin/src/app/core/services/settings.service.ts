import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ICustomSettings } from '../models/CustomSettings';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ApiResponse } from '../models/ApiResponse';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private baseUrl = environment.apiUrl;
  private customSetting!: ICustomSettings;

  constructor(private http: HttpClient) {}
  async getSettings(): Promise<ICustomSettings> {
    if (this.customSetting) {
      return this.customSetting;
    }
    return await this.loadSettings().then(() => this.customSetting);
  }
  loadSettings(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.get('settings').subscribe({
        next: (res) => {
          if (res.responseStatus === 0) {
            resolve(); // no data but no crash
          } else {
            this.customSetting = res.data;
            resolve();
          }
        },
        error: (err) => {
          console.error('Settings load failed:', err);
          resolve(); // DO NOT reject (to avoid breaking app startup)
        },
      });
    });
  }

  get<T>(
    endpoint: string,
    params?: HttpParams
  ): Observable<ApiResponse<ICustomSettings>> {
    return this.http
      .get<ApiResponse<ICustomSettings>>(`${this.baseUrl}/${endpoint}`, {
        params,
      })
      .pipe(
        catchError((err) => {
          return throwError(() => err);
        })
      );
  }
}
