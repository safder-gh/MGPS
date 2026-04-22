import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BaseHttpClientService } from './base-http-client.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiResponse } from '../models/ApiResponse';
import { CurrentUser } from '../models/CurrentUser';
import { User } from '../../features/users/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN = 'refresh_token';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$: Observable<User | null> =
    this.currentUserSubject.asObservable();
  constructor(
    private api: BaseHttpClientService<object>,
    private router: Router,
  ) {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const tempUser = JSON.parse(savedUser) as CurrentUser;
      this.currentUserSubject.next(tempUser.user);
    }
  }
  private loggedIn = false; // change this based on real auth check
  setUser(user: CurrentUser) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user.user);
  }

  clearUser() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN);
    this.currentUserSubject.next(null);
  }

  get user(): User | null {
    if (!this.currentUserSubject.value) {
      this.router.navigate(['/login']);
    }
    return this.currentUserSubject.value;
  }
  // 🔹 Save token after login
  setToken(token: string, refreshToken: string) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.REFRESH_TOKEN, refreshToken);
  }

  // 🔹 Get token
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN);
  }

  // 🔹 Check if logged in (token exists and is valid)
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Optional: decode JWT and check expiry
    const payload = this.decodeToken(token);
    if (!payload) return false;

    const exp = payload.exp * 1000 * 10; // expiry in ms
    return Date.now() < exp;
  }
  // 🔹 Call API to login and store token
  login(username: string, password: string) {
    return this.api.post<ApiResponse<CurrentUser>>('user/login', {
      username,
      password,
      FmcToken: '',
      DeviceModel: '',
    });
  }
  refreshToken(refreshToken: string) {
    return this.api.post<ApiResponse<CurrentUser>>('user/refresh', {
      refreshToken,
    });
  }
  changePassword(username: string, oldPassword: string, newPassword: string) {
    return this.api.post<ApiResponse<CurrentUser[]>>('user/passwordchange', {
      username,
      oldPassword,
      newPassword,
    });
  }
  forgetpassword(username: string) {
    return this.api.post<ApiResponse<CurrentUser[]>>('user/forgetpassword', {
      username,
    });
  }
  // 🔹 Logout
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    this.router.navigate(['/login']);
  }
  // 🔹 Decode JWT
  private decodeToken(token: string): any | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch (e) {
      return null;
    }
  }
}
