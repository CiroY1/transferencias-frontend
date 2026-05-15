import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse } from '../../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  login(dto: { email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.apiUrl}/api/auth/login`, dto)
      .pipe(tap(res => this.guardarSesion(res)));
  }

  registro(dto: {
    nombre: string;
    email: string;
    documento: string;
    password: string;
  }): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.apiUrl}/api/auth/registro`, dto)
      .pipe(tap(res => this.guardarSesion(res)));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('email');
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string {
    return localStorage.getItem('token') ?? '';
  }

  getNombre(): string {
    return localStorage.getItem('nombre') ?? '';
  }

  getEmail(): string {
    return localStorage.getItem('email') ?? '';
  }

  private guardarSesion(res: ApiResponse<AuthResponse>): void {
    if (res.success && res.data) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('nombre', res.data.nombre);
      localStorage.setItem('email', res.data.email);
    }
  }
}
