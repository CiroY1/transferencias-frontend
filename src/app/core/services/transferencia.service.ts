import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Transferencia } from '../../models';

export interface TransferenciaDto {
  cuentaOrigenNumero: string;
  cuentaDestinoNumero: string;
  monto: number;
  descripcion?: string;
}

@Injectable({ providedIn: 'root' })
export class TransferenciaService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  generarIdempotencyKey(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  transferir(dto: TransferenciaDto): Observable<ApiResponse<Transferencia>> {
    return this.http.post<ApiResponse<Transferencia>>(
      `${this.apiUrl}/api/transferencias`,
      dto,
      { headers: { 'Idempotency-Key': this.generarIdempotencyKey() } }
    );
  }

  detalle(id: number): Observable<ApiResponse<Transferencia>> {
    return this.http.get<ApiResponse<Transferencia>>(
      `${this.apiUrl}/api/transferencias/${id}`
    );
  }

  reversar(id: number): Observable<ApiResponse<Transferencia>> {
    return this.http.post<ApiResponse<Transferencia>>(
      `${this.apiUrl}/api/transferencias/${id}/reversar`,
      {}
    );
  }
}
