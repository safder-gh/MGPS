import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { RouteService } from '../../features/routes/route.service';
import { AuthService } from '../services/auth.service';
import { allowedUrls, excludedUrls } from '../shared/common';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const routeService = inject(RouteService);
  const router = inject(Router);
  if (excludedUrls.some((url) => state.url === url)) {
    return true;
  }
  return routeService.getByUserId(authService.user?.id!).pipe(
    map((res) => {
      const routes = res.data || [];

      const isExists =
        routes.some((r) => r.path === state.url) ||
        allowedUrls.some((url) => state.url === url);

      if (!isExists) {
        router.navigate(['/unauthorized']);
      }

      return isExists;
    }),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    }),
  );
};
