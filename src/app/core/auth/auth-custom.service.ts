import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap } from 'rxjs';
import { environment } from '../../../enviroments/enviroments';
import { LoginUserDto, RegisterUserDto, User } from '../models/user';

// The API sends back only { token }. The user's details are inside the token.
interface AuthResponse {
  token: string;
}

// What the API puts inside the JWT payload
interface TokenPayload {
  sub: string; // the user's _id
  email: string;
  name: string;
  iat: number; // issued at (seconds since 1970)
  exp: number; // expires at (seconds since 1970)
}

// The access token lives only in memory (a signal): nothing is written to localStorage, so a
// script injected into the page cannot read it. The long-lived refresh token is an httpOnly
// cookie that only the browser and the API can see.
@Injectable({
  providedIn: 'root',
})
export class AuthCustomService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private http = inject(HttpClient);
  private router = inject(Router);

  // private, writable state: only this service can change it
  private readonly _token = signal<string | null>(null);
  private readonly _currentUser = signal<User | null>(null);

  // public, read-only state for components to use
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  private refreshTimer?: ReturnType<typeof setTimeout>;
  // keeps track of a refresh that is already running so we never send two at once
  private refreshInProgress$?: Observable<string>;

  get token(): string | null {
    return this._token();
  }

  addUser(user: RegisterUserDto): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, user);
  }

  // withCredentials: true lets the browser accept (and later send) the refresh cookie
  login(userCredentials: LoginUserDto): Observable<void> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials, { withCredentials: true })
      .pipe(
        tap((res) => this.setSession(res)),
        map(() => undefined),
      );
  }

  // Tell the API to delete the refresh token and clear the cookie, then log out locally.
  // We don't wait for the reply: the user is logged out in the browser either way.
  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).subscribe({ error: () => {} });
    this.clearSession();
    this.router.navigate(['/login']);
  }

  // Swap the refresh-token cookie for a new access token.
  // Returns the new token so the interceptor can retry the request that failed.
  refresh(): Observable<string> {
    if (!this.refreshInProgress$) {
      this.refreshInProgress$ = this.http
        .post<AuthResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true })
        .pipe(
          tap((res) => this.setSession(res)),
          map((res) => res.token),
          finalize(() => (this.refreshInProgress$ = undefined)),
          shareReplay(1),
        );
    }
    return this.refreshInProgress$;
  }

  // Reads the payload of the JWT. This does NOT check the signature (only the API can do that),
  // so we use it for display and timing only, never to decide what the user is allowed to do.
  private decodeToken(token: string): TokenPayload {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as TokenPayload;
  }

  // Refresh 30 seconds before the token expires (never sooner than 5 seconds from now,
  // so a very short token lifetime cannot cause a refresh loop)
  private scheduleRefresh(payload: TokenPayload): void {
    const msLeft = payload.exp * 1000 - Date.now();
    const refreshIn = Math.max(msLeft - 30_000, 5_000);
    clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({ error: () => this.logout() });
    }, refreshIn);
  }

  private setSession(res: AuthResponse): void {
    this._token.set(res.token);
    const payload = this.decodeToken(res.token);
    this._currentUser.set({ _id: payload.sub, name: payload.name, email: payload.email });
    this.scheduleRefresh(payload);
  }

  private clearSession(): void {
    clearTimeout(this.refreshTimer);
    this._token.set(null);
    this._currentUser.set(null);
  }
}
