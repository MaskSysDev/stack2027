import { Button } from "@stack2027/ui/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@stack2027/ui/components/ui/native-select";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useCallback, useId } from "react";

import type { DataTableFeatures } from "./data-table-features";

interface DataTablePaginationProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures, TData>;
  total: number;
}

const pageSizeOptions = [10, 20, 50, 100] as const;

function DataTablePagination<TData extends RowData>({
  table,
  total,
}: DataTablePaginationProps<TData>) {
  const pageSizeId = useId();
  const { pageIndex, pageSize } = table.state.pagination;
  const pageCount = Math.max(table.getPageCount(), 1);
  const firstItem = total === 0 ? 0 : pageIndex * pageSize + 1;
  const lastItem = Math.min((pageIndex + 1) * pageSize, total);
  const handlePageSizeChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      table.setPageSize(Number(event.currentTarget.value));
    },
    [table]
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {firstItem}–{lastItem} de {total} registros
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-muted-foreground text-sm" htmlFor={pageSizeId}>
          Linhas por página
        </label>
        <NativeSelect
          className="w-24"
          id={pageSizeId}
          onChange={handlePageSizeChange}
          value={String(pageSize)}
        >
          {pageSizeOptions.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <span className="text-muted-foreground min-w-24 text-center text-sm">
          Página {pageIndex + 1} de {pageCount}
        </span>
        <Button
          aria-label="Página anterior"
          disabled={!table.getCanPreviousPage()}
          onClick={table.previousPage}
          size="icon"
          type="button"
          variant="outline"
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          aria-label="Próxima página"
          disabled={!table.getCanNextPage()}
          onClick={table.nextPage}
          size="icon"
          type="button"
          variant="outline"
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export { DataTablePagination };
