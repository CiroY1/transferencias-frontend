import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value as string;
  if (!v) return null;
  const valido =
    v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /[0-9]/.test(v);
  return valido ? null : { passwordDebil: true };
}

function documentoValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value as string;
  if (!v) return null;
  return /^\d{6,20}$/.test(v) ? null : { documentoInvalido: true };
}

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    documento: ['', [Validators.required, documentoValidator]],
    password: ['', [Validators.required, passwordValidator]]
  });

  loading = signal(false);
  error = signal('');

  get nombreCtrl() { return this.form.get('nombre')!; }
  get emailCtrl() { return this.form.get('email')!; }
  get documentoCtrl() { return this.form.get('documento')!; }
  get passwordCtrl() { return this.form.get('password')!; }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth
      .registro(
        this.form.value as {
          nombre: string;
          email: string;
          documento: string;
          password: string;
        }
      )
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/cuentas']),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Error al registrarse. Verifica los datos.')
      });
  }
}
