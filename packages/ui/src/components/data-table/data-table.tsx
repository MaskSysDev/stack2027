import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@stack2027/ui/components/ui/empty";
import { Skeleton } from "@stack2027/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@stack2027/ui/components/ui/table";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { cn } from "cn";
import type { ReactNode } from "react";
import { useId } from "react";

import type { DataTableFeatures } from "./data-table-features";

interface DataTableProps<TData extends RowData> {
  caption: string;
  emptyMessage: string;
  errorMessage?: string;
  isLoading?: boolean;
  table: ReactTable<DataTableFeatures, TData>;
  tableClassName?: string;
}

const skeletonRowIds = [
  "loading-row-1",
  "loading-row-2",
  "loading-row-3",
  "loading-row-4",
  "loading-row-5",
] as const;

function DataTable<TData extends RowData>({
  caption,
  emptyMessage,
  errorMessage,
  isLoading = false,
  tableClassName = "min-w-[48rem]",
  table,
}: DataTableProps<TData>) {
  const captionId = useId();
  const { rows } = table.getRowModel();
  const columns = table.getAllLeafColumns();
  let body: ReactNode;

  if (isLoading) {
    body = skeletonRowIds.map((rowId) => (
      <TableRow aria-hidden="true" key={rowId}>
        {columns.map((column) => (
          <TableCell key={column.id}>
            <Skeleton className="h-4 w-20" />
          </TableCell>
        ))}
      </TableRow>
    ));
  } else if (rows.length > 0) {
    body = rows.map((row) => (
      <TableRow key={row.id}>
        {row.getAllCells().map((cell) => (
          <TableCell key={cell.id}>
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ));
  } else {
    body = (
      <TableRow>
        <TableCell colSpan={Math.max(columns.length, 1)}>
          <Empty className="border-0">
            <EmptyHeader>
              <EmptyTitle>
                {errorMessage ? "Falha ao carregar" : "Nenhum resultado"}
              </EmptyTitle>
              <EmptyDescription>
                {errorMessage ?? emptyMessage}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby={captionId}
      className="relative w-full overflow-x-auto rounded-md border outline-offset-2 [&>[data-slot=table-container]]:overflow-visible"
    >
      <Table className={cn("w-full", tableClassName)}>
        <TableCaption className="sr-only" id={captionId}>
          {caption}
        </TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sortDirection = header.column.getIsSorted();
                let ariaSort: "ascending" | "descending" | undefined;
                if (sortDirection === "asc") {
                  ariaSort = "ascending";
                } else if (sortDirection === "desc") {
                  ariaSort = "descending";
                }

                return (
                  <TableHead aria-sort={ariaSort} key={header.id} scope="col">
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>{body}</TableBody>
      </Table>
      {isLoading ? (
        <span className="sr-only" role="status">
          Carregando registros.
        </span>
      ) : null}
      {errorMessage && rows.length > 0 ? (
        <p className="text-destructive px-3 py-2 text-sm" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}

export { DataTable };
