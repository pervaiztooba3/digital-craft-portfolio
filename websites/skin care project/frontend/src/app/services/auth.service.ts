import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id?: number;
  name: string;
  email: string;
  avatar?: string;
  skin_type?: string;
  created_at?: string;
}

export interface AuthResponse {
  token?: string;
  access_token?: string;
  user: User;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'glowify_token';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public userSignal = signal<User | null>(null);

  constructor() {
    const token = this.getToken();
    if (token) {
      this.loadCurrentUser().subscribe();
    }
  }

  public getToken(): string | null {
    try {
      return localStorage.getItem(this.TOKEN_KEY);
    } catch {
      return null;
    }
  }

  public setToken(token: string): void {
    try {
      localStorage.setItem(this.TOKEN_KEY, token);
    } catch (e) {
      console.error('Error saving token', e);
    }
  }

  public removeToken(): void {
    try {
      localStorage.removeItem(this.TOKEN_KEY);
    } catch (e) {
      console.error('Error removing token', e);
    }
  }

  public isAuthenticated(): boolean {
    return !!this.getToken();
  }

  public loadCurrentUser(): Observable<User | null> {
    if (!this.getToken()) {
      this.currentUserSubject.next(null);
      this.userSignal.set(null);
      return of(null);
    }

    return this.http.get<any>(`${environment.apiUrl}/user`).pipe(
      tap((user) => {
        const userData = user.data || user;
        this.currentUserSubject.next(userData);
        this.userSignal.set(userData);
      }),
      catchError((error) => {
        console.warn('Failed to fetch current user session', error);
        // If 401 or invalid token, clear
        if (error.status === 401) {
          this.removeToken();
          this.currentUserSubject.next(null);
          this.userSignal.set(null);
        }
        return of(null);
      })
    );
  }

  public register(userData: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/register`, userData).pipe(
      tap((res) => {
        const token = res.token || res.access_token;
        if (token) {
          this.setToken(token);
        }
        if (res.user) {
          this.currentUserSubject.next(res.user);
          this.userSignal.set(res.user);
        }
      })
    );
  }

  public login(credentials: { email: string; password: string; remember?: boolean }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        const token = res.token || res.access_token;
        if (token) {
          this.setToken(token);
        }
        if (res.user) {
          this.currentUserSubject.next(res.user);
          this.userSignal.set(res.user);
        }
      })
    );
  }

  public logout(): Observable<any> {
    const clearSession = () => {
      this.removeToken();
      this.currentUserSubject.next(null);
      this.userSignal.set(null);
      this.router.navigate(['/login']);
    };

    return this.http.post(`${environment.apiUrl}/logout`, {}).pipe(
      tap(() => clearSession()),
      catchError(() => {
        clearSession();
        return of(true);
      })
    );
  }

  public getUser(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/user`);
  }
}
