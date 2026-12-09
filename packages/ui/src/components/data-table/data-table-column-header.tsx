import { Button } from "@stack2027/ui/components/ui/button";
import type { Column, RowData } from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { useCallback } from "react";

import type { DataTableFeatures } from "./data-table-features";

interface DataTableColumnHeaderProps<TData extends RowData, TValue> {
  column: Column<DataTableFeatures, TData, TValue>;
  title: string;
}

function DataTableColumnHeader<TData extends RowData, TValue>({
  column,
  title,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const canSort = column.getCanSort();
  const sortDirection = column.getIsSorted();
  const handleSort = useCallback(
    () => column.toggleSorting(sortDirection === "asc"),
    [column, sortDirection]
  );
  if (!canSort) {
    return <span>{title}</span>;
  }
  let sortIcon = <ArrowUpDownIcon aria-hidden="true" data-icon="inline-end" />;
  if (sortDirection === "asc") {
    sortIcon = <ArrowUpIcon aria-hidden="true" data-icon="inline-end" />;
  } else if (sortDirection === "desc") {
    sortIcon = <ArrowDownIcon aria-hidden="true" data-icon="inline-end" />;
  }

  return (
    <Button
      aria-description="Ordenável"
      className="-ml-2"
      onClick={handleSort}
      size="sm"
      type="button"
      variant="ghost"
    >
      {title}
      {sortIcon}
    </Button>
  );
}

export { DataTableColumnHeader };
