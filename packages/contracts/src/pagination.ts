import { z } from "zod";

export const SORT_DIRECTIONS = ["asc", "desc"] as const;
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

/**
 * Base de paginação compartilhada por todas as listagens server-side.
 * `coerce` permite receber os valores como strings vindas de search params
 * da URL sem duplicar parsing em cada rota.
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .default(DEFAULT_PAGE_SIZE),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

/** Contrato de resposta paginada consumido pela DataTable e pelos loaders. */
export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
}
