import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Cuenta } from '../../models';
import { CuentaService } from '../../core/services/cuenta.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';

@Component({
  selector: 'app-cuentas',
  imports: [NavbarComponent, ReactiveFormsModule],
  templateUrl: './cuentas.component.html'
})
export class CuentasComponent implements OnInit {
  private cuentaService = inject(CuentaService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  cuentas = signal<Cuenta[]>([]);
  loading = signal(true);
  error = signal('');

  showModalNueva = signal(false);
  formNueva = this.fb.group({ tipo: ['AHORROS', Validators.required] });
  loadingNueva = signal(false);
  errorNueva = signal('');
  exitoNueva = signal(false);

  showModalDepositar = signal(false);
  cuentaSeleccionada = signal<Cuenta | null>(null);
  formDepositar = this.fb.group({
    monto: [null as number | null, [Validators.required, Validators.min(1)]],
    descripcion: ['Depósito en efectivo']
  });
  loadingDepositar = signal(false);
  errorDepositar = signal('');

  ngOnInit(): void {
    this.cargarCuentas();
  }

  cargarCuentas(): void {
    this.loading.set(true);
    this.error.set('');
    this.cuentaService
      .listar()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: res => this.cuentas.set(res.data ?? []),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Error al cargar las cuentas.')
      });
  }

  irAExtracto(cuenta: Cuenta): void {
    this.router.navigate(['/extracto', cuenta.numero]);
  }

  irATransferencia(): void {
    this.router.navigate(['/transferencia']);
  }

  abrirModalNueva(): void {
    this.showModalNueva.set(true);
    this.errorNueva.set('');
    this.exitoNueva.set(false);
    this.formNueva.reset({ tipo: 'AHORROS' });
  }

  cerrarModalNueva(): void {
    this.showModalNueva.set(false);
  }

  crearCuenta(): void {
    if (this.formNueva.invalid) return;
    this.loadingNueva.set(true);
    this.errorNueva.set('');
    const tipo = this.formNueva.value.tipo as 'AHORROS' | 'CORRIENTE';
    this.cuentaService
      .crear({ tipo })
      .pipe(finalize(() => this.loadingNueva.set(false)))
      .subscribe({
        next: res => {
          this.cuentas.update(prev => [...prev, res.data]);
          this.exitoNueva.set(true);
          setTimeout(() => {
            this.showModalNueva.set(false);
            this.exitoNueva.set(false);
          }, 1500);
        },
        error: (err: HttpErrorResponse) =>
          this.errorNueva.set(err.error?.message || 'Error al crear la cuenta.')
      });
  }

  abrirModalDepositar(event: Event, cuenta: Cuenta): void {
    event.stopPropagation();
    this.cuentaSeleccionada.set(cuenta);
    this.showModalDepositar.set(true);
    this.errorDepositar.set('');
    this.formDepositar.reset({ monto: null, descripcion: 'Depósito en efectivo' });
  }

  cerrarModalDepositar(): void {
    this.showModalDepositar.set(false);
    this.cuentaSeleccionada.set(null);
  }

  depositar(): void {
    const seleccionada = this.cuentaSeleccionada();
    if (this.formDepositar.invalid || !seleccionada) return;
    this.loadingDepositar.set(true);
    this.errorDepositar.set('');
    const { monto, descripcion } = this.formDepositar.value;
    this.cuentaService
      .depositar({
        numeroCuenta: seleccionada.numero,
        monto: monto!,
        descripcion: descripcion || 'Depósito en efectivo'
      })
      .pipe(finalize(() => this.loadingDepositar.set(false)))
      .subscribe({
        next: res => {
          this.cuentas.update(prev => {
            const idx = prev.findIndex(c => c.numero === seleccionada.numero);
            if (idx < 0) return prev;
            const copia = [...prev];
            copia[idx] = res.data;
            return copia;
          });
          this.cerrarModalDepositar();
        },
        error: (err: HttpErrorResponse) =>
          this.errorDepositar.set(err.error?.message || 'Error al realizar el depósito.')
      });
  }

  formatCOP(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  }
}
