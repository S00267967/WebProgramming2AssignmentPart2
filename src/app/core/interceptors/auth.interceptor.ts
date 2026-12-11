import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { environment } from '../../../enviroments/enviroments';
import { AuthCustomService } from '../auth/auth-custom.service';

// returns a copy of the request with the token attached as a bearer token (if we have one)
function withToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

// A 401 from these routes must NOT trigger a refresh: a 401 from login just means a wrong
// password, and a 401 from refresh would send us round in a loop.
function isAuthPath(url: string): boolean {
  const authPaths = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
  return authPaths.some((path) => url.startsWith(`${environment.apiUrl}${path}`));
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthCustomService);

  // never send our token to any other server
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  return next(withToken(req, authService.token)).pipe(
    catchError((err) => {
      if (err.status === 401 && !isAuthPath(req.url)) {
        // The access token has expired (or is missing). Get a new one with the refresh
        // cookie and send the original request again.
        return authService.refresh().pipe(
          catchError(() => {
            // the refresh token has expired too, so the user has to log in again
            authService.logout();
            return throwError(() => err);
          }),
          switchMap((newToken) => next(withToken(req, newToken))),
        );
      }
      return throwError(() => err);
    }),
  );
};
