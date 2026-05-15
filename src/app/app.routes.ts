import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/registro/registro.component').then(m => m.RegistroComponent)
  },
  {
    path: 'cuentas',
    loadComponent: () =>
      import('./pages/cuentas/cuentas.component').then(m => m.CuentasComponent),
    canActivate: [authGuard]
  },
  {
    path: 'transferencia',
    loadComponent: () =>
      import('./pages/transferencia/transferencia.component').then(
        m => m.TransferenciaComponent
      ),
    canActivate: [authGuard]
  },
  {
    path: 'extracto/:numero',
    loadComponent: () =>
      import('./pages/extracto/extracto.component').then(m => m.ExtractoComponent),
    canActivate: [authGuard]
  }
];
