import * as XLSX from "xlsx";
import type { DatasetColumn, DatasetRow } from "@/lib/dataset-types";

function escapeCsvValue(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue = String(value);

  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function triggerDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function downloadDatasetJson(filename: string, rows: DatasetRow[]) {
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json;charset=utf-8" });
  triggerDownload(filename, blob);
}

export function downloadDatasetCsv(filename: string, columns: DatasetColumn[], rows: DatasetRow[]) {
  const header = columns.map((column) => escapeCsvValue(column.label)).join(",");
  const body = rows
    .map((row) => columns.map((column) => escapeCsvValue(row[column.key] ?? null)).join(","))
    .join("\n");
  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  triggerDownload(filename, blob);
}

export function downloadDatasetXls(filename: string, columns: DatasetColumn[], rows: DatasetRow[]) {
  const sheetRows = rows.map((row) => {
    const sheetRow: Record<string, string | number | boolean | null> = {};

    for (const column of columns) {
      sheetRow[column.label] = row[column.key] ?? null;
    }

    return sheetRow;
  });

  const worksheet = XLSX.utils.json_to_sheet(sheetRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Dataset");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  triggerDownload(filename, blob);
}

export function buildDatasetFilename(prefix: string, extension: string) {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return `${prefix}-${timestamp}.${extension}`;
}
