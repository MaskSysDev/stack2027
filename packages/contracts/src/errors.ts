/**
 * Códigos de erro de domínio usados pela API, pelo auth e pela UI.
 * Os valores são um contrato estável: a interface decide o fluxo pelo
 * código, nunca pelo texto da mensagem.
 */
export const ERROR_CODES = {
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/** Mensagens padrão em pt-BR, usadas quando o chamador não informa uma mais específica. */
export const ERROR_MESSAGES = {
  UNAUTHORIZED: "Faça login para continuar.",
  FORBIDDEN: "Você não tem permissão para executar esta ação.",
  NOT_FOUND: "Registro não encontrado.",
  CONFLICT: "Este registro já existe.",
  VALIDATION_ERROR: "Os dados enviados são inválidos.",
} as const satisfies Record<ErrorCode, string>;

/** Status HTTP equivalente, para respostas fora do tRPC (ex.: server routes). */
export const ERROR_HTTP_STATUS = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
} as const satisfies Record<ErrorCode, number>;

export interface DomainError {
  code: ErrorCode;
  message: string;
}

export function createDomainError(
  code: ErrorCode,
  message: string = ERROR_MESSAGES[code]
): DomainError {
  return { code, message };
}
