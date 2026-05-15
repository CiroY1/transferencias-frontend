import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Cuenta, Transferencia } from '../../models';
import { CuentaService } from '../../core/services/cuenta.service';
import { TransferenciaService } from '../../core/services/transferencia.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';

@Component({
  selector: 'app-transferencia',
  imports: [NavbarComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './transferencia.component.html'
})
export class TransferenciaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private cuentaService = inject(CuentaService);
  private transferenciaService = inject(TransferenciaService);
  private router = inject(Router);

  cuentas = signal<Cuenta[]>([]);
  loadingCuentas = signal(true);
  loadingTransferencia = signal(false);
  loadingReversar = signal(false);

  error = signal('');
  errorReversar = signal('');
  transferenciaResult = signal<Transferencia | null>(null);

  readonly COMISION = 1000;

  form = this.fb.group({
    cuentaOrigenNumero: ['', Validators.required],
    cuentaDestinoNumero: ['', Validators.required],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    descripcion: ['']
  });

  ngOnInit(): void {
    this.cuentaService
      .listar()
      .pipe(finalize(() => this.loadingCuentas.set(false)))
      .subscribe({
        next: res => {
          const activas = (res.data ?? []).filter(c => c.activa);
          this.cuentas.set(activas);
          if (activas.length > 0) {
            this.form.patchValue({ cuentaOrigenNumero: activas[0].numero });
          }
        },
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'No se pudieron cargar tus cuentas.')
      });
  }

  get montoActual(): number {
    return this.form.get('monto')?.value ?? 0;
  }

  get totalDebitado(): number {
    return this.montoActual > 0 ? this.montoActual + this.COMISION : 0;
  }

  get cuentaOrigen(): Cuenta | undefined {
    return this.cuentas().find(c => c.numero === this.form.get('cuentaOrigenNumero')?.value);
  }

  get saldoInsuficiente(): boolean {
    return !!this.cuentaOrigen && this.totalDebitado > this.cuentaOrigen.saldo;
  }

  confirmarTransferencia(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loadingTransferencia.set(true);
    this.error.set('');
    this.transferenciaService
      .transferir({
        cuentaOrigenNumero: this.form.value.cuentaOrigenNumero!,
        cuentaDestinoNumero: this.form.value.cuentaDestinoNumero!,
        monto: this.form.value.monto!,
        descripcion: this.form.value.descripcion || undefined
      })
      .pipe(finalize(() => this.loadingTransferencia.set(false)))
      .subscribe({
        next: res => this.transferenciaResult.set(res.data),
        error: (err: HttpErrorResponse) => {
          if (err.status === 422) {
            this.error.set(err.error?.message || 'Saldo insuficiente.');
          } else if (err.status === 404) {
            this.error.set('La cuenta destino no existe.');
          } else if (err.status === 403) {
            this.error.set('No tienes permisos sobre la cuenta de origen.');
          } else {
            this.error.set(err.error?.message || 'Error al realizar la transferencia.');
          }
        }
      });
  }

  reversar(): void {
    const result = this.transferenciaResult();
    if (!result) return;
    this.loadingReversar.set(true);
    this.errorReversar.set('');
    this.transferenciaService
      .reversar(result.id)
      .pipe(finalize(() => this.loadingReversar.set(false)))
      .subscribe({
        next: res => this.transferenciaResult.set(res.data),
        error: (err: HttpErrorResponse) =>
          this.errorReversar.set(err.error?.message || 'No se pudo reversar la transferencia.')
      });
  }

  nuevaTransferencia(): void {
    this.transferenciaResult.set(null);
    this.error.set('');
    this.errorReversar.set('');
    this.form.reset({
      cuentaOrigenNumero: this.cuentas()[0]?.numero ?? '',
      cuentaDestinoNumero: '',
      monto: null,
      descripcion: ''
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
