import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { routes } from './app.routes';
import { apiKeyInterceptor } from './core/interceptors/api-key.interceptor';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthCustomService } from './core/auth/auth-custom.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // errorInterceptor is first, so on the way back it runs LAST: authInterceptor still sees the raw 401
    provideHttpClient(withInterceptors([errorInterceptor, apiKeyInterceptor, authInterceptor])),
    // On startup try to swap the refresh cookie for an access token, so F5 keeps you logged in.
    // Angular waits for this before routing. catchError makes a logged-out visitor load normally.
    provideAppInitializer(() => {
      const auth = inject(AuthCustomService);
      return auth.refresh().pipe(catchError(() => of(null)));
    }),
  ],
};
