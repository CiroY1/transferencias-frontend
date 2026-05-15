import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  template: `
    <nav class="bg-blue-900 text-white px-6 py-4 flex items-center justify-between shadow-lg">
      <div class="flex items-center gap-3 cursor-pointer" (click)="irACuentas()">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
        <span class="text-xl font-bold tracking-wide">BancoApp</span>
      </div>
      <div class="flex items-center gap-4">
        <span class="text-sm text-blue-200 hidden sm:block">
          Hola, <strong class="text-white">{{ nombre }}</strong>
        </span>
        <button
          (click)="cerrarSesion()"
          class="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200">
          Cerrar sesión
        </button>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  get nombre(): string {
    return this.auth.getNombre();
  }

  cerrarSesion(): void {
    this.auth.logout();
  }

  irACuentas(): void {
    this.router.navigate(['/cuentas']);
  }
}
