export class AppError {
  public readonly message: string;
  public readonly statusCode: number;
  /** Identifica o motivo quando o código precisa distingui-lo (ex.: disponibilidade). */
  public readonly code?: string;

  constructor(message: string, statusCode = 400, code?: string) {
    this.message = message;
    this.statusCode = statusCode;
    this.code = code;
  }
}
