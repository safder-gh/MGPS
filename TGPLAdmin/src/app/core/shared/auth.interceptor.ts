import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { excludedUrls } from './common';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // if (excludedUrls.some((url) => req.url.includes(url))) {
  //   return next(req);
  // }
  const auth: AuthService = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  var isRefreshing = false;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }

      // Prevent infinite loop (do not refresh refresh endpoint)
      if (req.url.includes('refresh')) {
        auth.clearUser();
        router.navigate(['/login']);
        return throwError(() => error);
      }

      // If already refreshing, ignore
      if (isRefreshing) {
        return throwError(() => error);
      }

      isRefreshing = true;

      return auth.refreshToken(auth.getRefreshToken()!).pipe(
        switchMap((res) => {
          isRefreshing = false;

          if (res.responseStatus !== 1 || !res.data) {
            auth.clearUser();
            router.navigate(['/login']);
            return EMPTY;
          }

          const currentUser = res.data;

          auth.setToken(currentUser.token, currentUser.refreshToken);
          auth.setUser(currentUser);

          // Retry original request with new token
          const clonedRequest = req.clone({
            setHeaders: {
              Authorization: `Bearer ${currentUser.token}`,
            },
          });

          return next(clonedRequest);
        }),

        catchError(() => {
          isRefreshing = false;
          auth.clearUser();
          router.navigate(['/login']);
          return EMPTY;
        }),
      );
    }),
  );
};
