"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { RowActionItem, RowActionsMenu } from "./row-actions-menu";

export type TableColumn<Row> = {
  header: string;
  render: (row: Row) => ReactNode;
  className?: string;
  headerClassName?: string;
};

type DataTableProps<Row> = {
  rows: Row[];
  columns: TableColumn<Row>[];
  getRowKey: (row: Row) => string;
  getRowActions?: (row: Row) => RowActionItem[];
  getBulkActions?: (selectedRows: Row[]) => RowActionItem[];
};

export function DataTable<Row>({ rows, columns, getRowKey, getRowActions, getBulkActions }: DataTableProps<Row>) {
  const [openRowKey, setOpenRowKey] = useState<string | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Set<string>>(new Set());
  const visibleRowKeys = rows.map(getRowKey);
  const selectedRows = rows.filter((row) => selectedRowKeys.has(getRowKey(row)));
  const allVisibleSelected = rows.length > 0 && rows.every((row) => selectedRowKeys.has(getRowKey(row)));
  const someVisibleSelected = rows.some((row) => selectedRowKeys.has(getRowKey(row)));
  const headerCheckboxRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedRowKeys((current) => {
      if (current.size === 0) return current;
      const next = new Set([...current].filter((rowKey) => visibleRowKeys.includes(rowKey)));
      return next.size === current.size ? current : next;
    });
    setOpenRowKey((current) => (current && !visibleRowKeys.includes(current) ? null : current));
  }, [visibleRowKeys]);

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someVisibleSelected && !allVisibleSelected;
    }
  }, [someVisibleSelected, allVisibleSelected]);

  function toggleRowSelection(rowKey: string) {
    setSelectedRowKeys((current) => {
      const next = new Set(current);
      if (next.has(rowKey)) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
  }

  function toggleAllVisibleRows() {
    setSelectedRowKeys((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        rows.forEach((row) => next.delete(getRowKey(row)));
        return next;
      }

      rows.forEach((row) => next.add(getRowKey(row)));
      return next;
    });
  }

  const bulkActions = getBulkActions?.(selectedRows) ?? [];

  return (
    <div className="space-y-3">
      {selectedRows.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm font-medium text-slate-700">
            {selectedRows.length} row{selectedRows.length === 1 ? "" : "s"} selected
          </div>
          <div className="flex flex-wrap gap-2">
            {bulkActions.map((action) => (
              <button
                key={action.label}
                type="button"
                disabled={action.disabled}
                onClick={() => {
                  action.onSelect();
                  setSelectedRowKeys(new Set());
                }}
                className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition ${
                  action.tone === "danger"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-12 px-4 py-3">
                <input
                  ref={headerCheckboxRef}
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisibleRows}
                  aria-label="Select all rows"
                  className="h-4 w-4 rounded border-slate-300 text-[#0D2131] focus:ring-[#0D2131]"
                />
              </th>
              {columns.map((column) => (
                <th key={column.header} className={`px-4 py-3 ${column.headerClassName ?? ""}`.trim()}>
                  {column.header}
                </th>
              ))}
              {getRowActions ? <th className="px-4 py-3 text-right">Actions</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {rows.map((row) => {
              const rowKey = getRowKey(row);
              const actions = getRowActions?.(row) ?? [];
              const isOpen = openRowKey === rowKey;
              const isSelected = selectedRowKeys.has(rowKey);

              return (
                <tr key={rowKey} className="align-top">
                  <td className="w-12 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRowSelection(rowKey)}
                      aria-label={`Select row ${rowKey}`}
                      className="h-4 w-4 rounded border-slate-300 text-[#0D2131] focus:ring-[#0D2131]"
                    />
                  </td>
                  {columns.map((column) => (
                    <td key={`${rowKey}-${column.header}`} className={`px-4 py-3 ${column.className ?? ""}`.trim()}>
                      {column.render(row)}
                    </td>
                  ))}
                  {getRowActions ? (
                    <td className="px-4 py-3">
                      <RowActionsMenu
                        open={isOpen}
                        onToggle={() => setOpenRowKey((current) => (current === rowKey ? null : rowKey))}
                        onClose={() => setOpenRowKey((current) => (current === rowKey ? null : current))}
                        items={actions}
                      />
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
