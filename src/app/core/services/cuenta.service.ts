import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParameterCodec, HttpParams, HttpUrlEncodingCodec } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Cuenta, Movimiento, PageResponse } from '../../models';

export interface FiltrosExtracto {
  tipo?: string;
  desde?: string;
  hasta?: string;
  page?: number;
  limit?: number;
}

// Angular's default encoder encodes ':' as '%3A'. Spring Boot's LocalDateTime parser
// receives the decoded value anyway, but some proxy configs don't decode before passing
// to Spring, causing parse failures. This encoder preserves ':' in parameter values.
class DateTimeParamEncoder extends HttpUrlEncodingCodec implements HttpParameterCodec {
  override encodeValue(v: string): string {
    return super.encodeValue(v).replace(/%3A/gi, ':');
  }
}

const DATE_ENCODER = new DateTimeParamEncoder();

@Injectable({ providedIn: 'root' })
export class CuentaService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  crear(dto: { tipo: 'AHORROS' | 'CORRIENTE' }): Observable<ApiResponse<Cuenta>> {
    return this.http.post<ApiResponse<Cuenta>>(`${this.apiUrl}/api/cuentas`, dto);
  }

  listar(): Observable<ApiResponse<Cuenta[]>> {
    return this.http.get<ApiResponse<Cuenta[]>>(`${this.apiUrl}/api/cuentas`);
  }

  detalle(numero: string): Observable<ApiResponse<Cuenta>> {
    return this.http.get<ApiResponse<Cuenta>>(`${this.apiUrl}/api/cuentas/${numero}`);
  }

  extracto(
    numero: string,
    filtros: FiltrosExtracto = {}
  ): Observable<ApiResponse<PageResponse<Movimiento>>> {
    let params = new HttpParams({ encoder: DATE_ENCODER });
    if (filtros.tipo) params = params.set('tipo', filtros.tipo);
    if (filtros.desde) params = params.set('desde', filtros.desde);
    if (filtros.hasta) params = params.set('hasta', filtros.hasta);
    if (filtros.page != null) params = params.set('page', filtros.page.toString());
    if (filtros.limit != null) params = params.set('limit', filtros.limit.toString());
    return this.http.get<ApiResponse<PageResponse<Movimiento>>>(
      `${this.apiUrl}/api/cuentas/${numero}/movimientos`,
      { params }
    );
  }

  depositar(dto: {
    numeroCuenta: string;
    monto: number;
    descripcion: string;
  }): Observable<ApiResponse<Cuenta>> {
    return this.http.post<ApiResponse<Cuenta>>(`${this.apiUrl}/api/cuentas/depositar`, dto);
  }
}
