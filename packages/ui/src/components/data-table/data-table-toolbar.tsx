import { Input } from "@stack2027/ui/components/ui/input";
import type { ChangeEvent, ReactNode } from "react";
import { useCallback, useId } from "react";

interface DataTableToolbarProps {
  children?: ReactNode;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  searchValue: string;
}

function DataTableToolbar({
  children,
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  searchValue,
}: DataTableToolbarProps) {
  const searchId = useId();
  const handleSearchChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onSearchChange(event.currentTarget.value),
    [onSearchChange]
  );

  return (
    <search
      aria-label="Filtros da tabela"
      className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label className="text-sm font-medium" htmlFor={searchId}>
          {searchLabel}
        </label>
        <Input
          autoCapitalize="none"
          autoComplete="off"
          className="w-full md:max-w-sm"
          id={searchId}
          name="q"
          onChange={handleSearchChange}
          placeholder={searchPlaceholder}
          type="search"
          value={searchValue}
        />
      </div>
      {children ? (
        <div className="flex flex-wrap items-end gap-3">{children}</div>
      ) : null}
    </search>
  );
}

export { DataTableToolbar };
