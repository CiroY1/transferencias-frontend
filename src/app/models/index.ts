export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
  mensaje: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  totalPages: number;
  totalElements: number;
  limit: number;
}

export interface Cuenta {
  id: number;
  numero: string;
  titularNombre: string;
  titularEmail: string;
  saldo: number;
  tipo: 'AHORROS' | 'CORRIENTE';
  activa: boolean;
  createdAt: string;
}

export interface Movimiento {
  id: number;
  tipo: 'DEBITO' | 'CREDITO';
  monto: number;
  saldoDespues: number;
  descripcion: string;
  fecha: string;
  transferenciaId: number | null;
}

export interface Transferencia {
  id: number;
  cuentaOrigenNumero: string;
  cuentaDestinoNumero: string;
  monto: number;
  comision: number;
  totalDebitado: number;
  estado: string;
  idempotencyKey: string;
  descripcion: string;
  fecha: string;
}
