import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthCustomService } from '../auth/auth-custom.service';

// Functional guard: logged-out users are sent to /login and brought back afterwards.
// The startup refresh in app.config.ts has already finished by the time this runs.
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthCustomService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

// Keeps logged-in users away from the login and register pages
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthCustomService);
  const router = inject(Router);
  return auth.isAuthenticated() ? router.createUrlTree(['/albums']) : true;
};
