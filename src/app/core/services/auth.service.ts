import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ORGANIZER' | 'TEAM_ADMIN' | 'PLAYER' | 'SCORER' | 'VIEWER';
  phone?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

const API = 'http://localhost:4000/api';
const TOKEN_KEY = 'crickhub_token';
const USER_KEY = 'crickhub_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<AuthUser | null>(this.readStoredUser());

  constructor(private http: HttpClient) {}

  private readStoredUser(): AuthUser | null {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  get token(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  register(name: string, email: string, password: string, role: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/auth/register`, { name, email, password, role }).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/auth/login`, { email, password }).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  updateProfile(data: { name?: string; phone?: string; bio?: string; avatarUrl?: string }): Observable<{ user: AuthUser }> {
    return this.http.put<{ user: AuthUser }>(`${API}/users/me`, data).pipe(
      tap((res) => {
        sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  private persistSession(res: AuthResponse): void {
    sessionStorage.setItem(TOKEN_KEY, res.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.currentUser.set(res.user);
  }
}
