import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { CuentaService, FiltrosExtracto } from '../../core/services/cuenta.service';
import { TransferenciaService } from '../../core/services/transferencia.service';
import { Cuenta, Movimiento, PageResponse, Transferencia } from '../../models';
import { NavbarComponent } from '../../shared/navbar/navbar.component';

@Component({
  selector: 'app-extracto',
  imports: [NavbarComponent, FormsModule, RouterLink],
  templateUrl: './extracto.component.html'
})
export class ExtractoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cuentaService = inject(CuentaService);
  private transferenciaService = inject(TransferenciaService);

  numeroCuenta = '';
  cuenta = signal<Cuenta | null>(null);
  movimientos = signal<Movimiento[]>([]);

  loadingCuenta = signal(true);
  loadingMovimientos = signal(true);
  error = signal('');

  filtros: FiltrosExtracto = { tipo: '', desde: '', hasta: '', page: 1, limit: 10 };
  paginacion = signal<Omit<PageResponse<Movimiento>, 'data'>>({
    page: 1, totalPages: 1, totalElements: 0, limit: 10
  });

  showModalTransferencia = signal(false);
  loadingTransferencia = signal(false);
  transferenciaDetalle = signal<Transferencia | null>(null);
  errorTransferencia = signal('');

  ngOnInit(): void {
    this.numeroCuenta = this.route.snapshot.paramMap.get('numero') ?? '';
    if (!this.numeroCuenta) {
      this.router.navigate(['/cuentas']);
      return;
    }
    this.cargarDetalleCuenta();
    this.cargarMovimientos();
  }

  cargarDetalleCuenta(): void {
    this.loadingCuenta.set(true);
    this.cuentaService
      .detalle(this.numeroCuenta)
      .pipe(finalize(() => this.loadingCuenta.set(false)))
      .subscribe({
        next: res => this.cuenta.set(res.data),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Error al cargar la cuenta.')
      });
  }

  cargarMovimientos(): void {
    this.loadingMovimientos.set(true);
    const filtrosBackend: FiltrosExtracto = { ...this.filtros };
    if (filtrosBackend.desde) filtrosBackend.desde += 'T00:00:00';
    if (filtrosBackend.hasta) filtrosBackend.hasta += 'T23:59:59';

    this.cuentaService
      .extracto(this.numeroCuenta, filtrosBackend)
      .pipe(finalize(() => this.loadingMovimientos.set(false)))
      .subscribe({
        next: res => {
          this.movimientos.set(res.data.data ?? []);
          this.paginacion.set({
            page: res.data.page,
            totalPages: res.data.totalPages,
            totalElements: res.data.totalElements,
            limit: res.data.limit
          });
        },
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Error al cargar los movimientos.')
      });
  }

  aplicarFiltros(): void {
    this.filtros.page = 1;
    this.cargarMovimientos();
  }

  limpiarFiltros(): void {
    this.filtros = { tipo: '', desde: '', hasta: '', page: 1, limit: 10 };
    this.cargarMovimientos();
  }

  cambiarPagina(nuevaPagina: number): void {
    const p = this.paginacion();
    if (nuevaPagina < 1 || nuevaPagina > p.totalPages) return;
    this.filtros.page = nuevaPagina;
    this.cargarMovimientos();
  }

  verDetalleTransferencia(id: number): void {
    this.showModalTransferencia.set(true);
    this.loadingTransferencia.set(true);
    this.transferenciaDetalle.set(null);
    this.errorTransferencia.set('');
    this.transferenciaService
      .detalle(id)
      .pipe(finalize(() => this.loadingTransferencia.set(false)))
      .subscribe({
        next: res => this.transferenciaDetalle.set(res.data),
        error: (err: HttpErrorResponse) =>
          this.errorTransferencia.set(err.error?.message || 'No se pudo cargar el detalle.')
      });
  }

  cerrarModalTransferencia(): void {
    this.showModalTransferencia.set(false);
  }

  get tieneFiltros(): boolean {
    return !!(this.filtros.tipo || this.filtros.desde || this.filtros.hasta);
  }

  formatCOP(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatFecha(fecha: string): string {
    return new Date(fecha).toLocaleString('es-CO', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
}
