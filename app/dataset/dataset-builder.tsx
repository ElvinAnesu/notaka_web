"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AppShell,
  Button,
  Card,
  EmptyState,
  SectionHeading,
  Select
} from "@/components/ui";
import { getDatasetFieldsBySection, getDatasetSections } from "@/lib/dataset-field-catalog";
import {
  buildDatasetFilename,
  downloadDatasetCsv,
  downloadDatasetJson,
  downloadDatasetXls
} from "@/lib/dataset-export";
import type {
  DatasetFilter,
  DatasetLookupOption,
  DatasetPreviewResult,
  DatasetScope,
  DatasetSurveyOption
} from "@/lib/dataset-types";
import {
  exportDatasetReport,
  fetchDatasetFieldCatalog,
  fetchDatasetLookupOptions,
  fetchDatasetSurveyOptions,
  previewDatasetReport
} from "@/lib/server-actions/dataset-actions";
import type { DatasetFieldDefinition } from "@/lib/dataset-field-catalog";

type FilterRowState = {
  id: string;
  section: string;
  fieldId: string;
  value: string;
};

type ExportFormat = "csv" | "json" | "xls";

const booleanOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" }
];

function createFilterRow(section = "Bio"): FilterRowState {
  const fields = getDatasetFieldsBySection(section);
  return {
    id: crypto.randomUUID(),
    section,
    fieldId: fields[0]?.id ?? "",
    value: ""
  };
}

function getFieldDefinition(fields: DatasetFieldDefinition[], fieldId: string) {
  return fields.find((field) => field.id === fieldId) ?? null;
}

export function DatasetBuilder() {
  const sections = useMemo(() => getDatasetSections(), []);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<DatasetFieldDefinition[]>([]);
  const [surveys, setSurveys] = useState<DatasetSurveyOption[]>([]);
  const [scope, setScope] = useState<DatasetScope>({
    surveyId: "",
    dateFrom: "",
    dateTo: "",
    submittedOnly: true
  });
  const [filterRows, setFilterRows] = useState<FilterRowState[]>([]);
  const [lookupOptionsByField, setLookupOptionsByField] = useState<Record<string, DatasetLookupOption[]>>({});
  const [results, setResults] = useState<DatasetPreviewResult | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isLoadingSurveys, setIsLoadingSurveys] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportLoading, setIsExportLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadInitialData() {
      try {
        const [surveyOptions, fieldCatalog] = await Promise.all([
          fetchDatasetSurveyOptions(),
          fetchDatasetFieldCatalog()
        ]);

        if (!isCurrent) {
          return;
        }

        setSurveys(surveyOptions);
        setFields(fieldCatalog);
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(error instanceof Error ? error.message : "Unable to load dataset options.");
        }
      } finally {
        if (isCurrent) {
          setIsLoadingSurveys(false);
        }
      }
    }

    loadInitialData();

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    }

    if (showExportMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showExportMenu]);

  async function ensureLookupOptions(fieldId: string) {
    const field = getFieldDefinition(fields, fieldId);

    if (!field || field.valueType !== "lookup" || !field.lookupTable || lookupOptionsByField[fieldId]) {
      return;
    }

    const options = await fetchDatasetLookupOptions(field.lookupTable);
    setLookupOptionsByField((current) => ({
      ...current,
      [fieldId]: options
    }));
  }

  function buildFilters(): DatasetFilter[] {
    return filterRows
      .filter((row) => row.fieldId && row.value)
      .map((row) => ({
        fieldId: row.fieldId,
        value: row.value
      }));
  }

  function buildScopePayload(): DatasetScope {
    return {
      surveyId: scope.surveyId || undefined,
      dateFrom: scope.dateFrom || undefined,
      dateTo: scope.dateTo || undefined,
      submittedOnly: scope.submittedOnly
    };
  }

  async function handleGenerateDataset() {
    setIsGenerating(true);
    setErrorMessage("");
    setShowExportMenu(false);

    try {
      const result = await previewDatasetReport({
        scope: buildScopePayload(),
        filters: buildFilters()
      });
      setResults(result);
    } catch (error) {
      setResults(null);
      setErrorMessage(error instanceof Error ? error.message : "Unable to generate dataset.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleExport(format: ExportFormat) {
    if (!results) {
      return;
    }

    setIsExportLoading(true);
    setShowExportMenu(false);
    setErrorMessage("");

    try {
      const exportResult = await exportDatasetReport({
        scope: buildScopePayload(),
        filters: buildFilters()
      });

      const filename = buildDatasetFilename("notaka-dataset", format === "xls" ? "xlsx" : format);

      if (format === "json") {
        downloadDatasetJson(filename, exportResult.rows);
      } else if (format === "xls") {
        downloadDatasetXls(filename, exportResult.columns, exportResult.rows);
      } else {
        downloadDatasetCsv(filename, exportResult.columns, exportResult.rows);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to export dataset.");
    } finally {
      setIsExportLoading(false);
    }
  }

  function updateFilterRow(rowId: string, patch: Partial<FilterRowState>) {
    setFilterRows((current) =>
      current.map((row) => {
        if (row.id !== rowId) {
          return row;
        }

        const nextRow = { ...row, ...patch };

        if (patch.section && patch.section !== row.section) {
          const sectionFields = getDatasetFieldsBySection(patch.section);
          nextRow.fieldId = sectionFields[0]?.id ?? "";
          nextRow.value = "";
        }

        if (patch.fieldId && patch.fieldId !== row.fieldId) {
          nextRow.value = "";
          void ensureLookupOptions(patch.fieldId);
        }

        return nextRow;
      })
    );
  }

  function addFilterRow() {
    const row = createFilterRow();
    setFilterRows((current) => [...current, row]);
    void ensureLookupOptions(row.fieldId);
  }

  function toggleFilters() {
    setShowFilters((current) => {
      const next = !current;

      if (next && filterRows.length === 0) {
        const row = createFilterRow();
        setFilterRows([row]);
        void ensureLookupOptions(row.fieldId);
      }

      return next;
    });
  }

  return (
    <AppShell
      title="Dataset"
    >
      <div className="min-w-0 space-y-6">
        <Card>
          <SectionHeading
            title="Scope"
            subtitle="Choose the survey, date range, and submission status, then generate the dataset."
          />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Survey</label>
              <Select
                value={scope.surveyId ?? ""}
                onChange={(value) => setScope((current) => ({ ...current, surveyId: value }))}
                options={[
                  { label: isLoadingSurveys ? "Loading surveys..." : "All surveys", value: "" },
                  ...surveys.map((survey) => ({ label: survey.name, value: survey.id }))
                ]}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date from</label>
              <input
                type="date"
                value={scope.dateFrom ?? ""}
                onChange={(event) => setScope((current) => ({ ...current, dateFrom: event.target.value }))}
                className="w-full border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-[#0D2131]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date to</label>
              <input
                type="date"
                value={scope.dateTo ?? ""}
                onChange={(event) => setScope((current) => ({ ...current, dateTo: event.target.value }))}
                className="w-full border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-[#0D2131]"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-3 border border-slate-200 px-4 py-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={scope.submittedOnly}
                  onChange={(event) =>
                    setScope((current) => ({ ...current, submittedOnly: event.target.checked }))
                  }
                />
                Submitted responses only
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <Button variant="outline" onClick={toggleFilters}>
              {showFilters ? "Hide filters" : "Filters"}
            </Button>
            <Button onClick={handleGenerateDataset} disabled={isGenerating || isExportLoading}>
              {isGenerating ? "Generating dataset..." : "Generate dataset"}
            </Button>
          </div>
        </Card>

        {showFilters ? (
          <Card>
            <SectionHeading
              title="Filters"
              subtitle="Optional question filters. All filters are combined with AND logic."
            />
            <div className="space-y-4">
              {filterRows.length === 0 ? (
                <EmptyState
                  title="No filters yet"
                  description="Add a filter to answer questions like gender counts or climate awareness."
                />
              ) : (
                filterRows.map((row) => {
                  const field = getFieldDefinition(fields, row.fieldId);
                  const sectionFields = getDatasetFieldsBySection(row.section);
                  const valueOptions =
                    field?.valueType === "boolean"
                      ? booleanOptions
                      : (lookupOptionsByField[row.fieldId] ?? []).map((option) => ({
                          label: option.name,
                          value: option.id
                        }));

                  return (
                    <div
                      key={row.id}
                      className="grid gap-3 border border-slate-200 p-4 md:grid-cols-[1fr_1.4fr_1fr_auto]"
                    >
                      <Select
                        value={row.section}
                        onChange={(value) => updateFilterRow(row.id, { section: value })}
                        options={sections.map((section) => ({ label: section, value: section }))}
                      />
                      <Select
                        value={row.fieldId}
                        onChange={(value) => updateFilterRow(row.id, { fieldId: value })}
                        options={sectionFields.map((sectionField) => ({
                          label: sectionField.label,
                          value: sectionField.id
                        }))}
                      />
                      <Select
                        value={row.value}
                        onChange={(value) => updateFilterRow(row.id, { value })}
                        options={[{ label: "Select value", value: "" }, ...valueOptions]}
                      />
                      <Button
                        variant="outline"
                        onClick={() => setFilterRows((current) => current.filter((item) => item.id !== row.id))}
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })
              )}

              <div>
                <Button variant="outline" onClick={addFilterRow}>
                  Add filter
                </Button>
              </div>
            </div>
          </Card>
        ) : null}

        {errorMessage ? (
          <Card>
            <div className="text-sm text-rose-600">{errorMessage}</div>
          </Card>
        ) : null}

        <Card>
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-900">Results</div>
              <div className="mt-1 text-sm text-slate-500">
                {results
                  ? `${results.totalCount} matching response${results.totalCount === 1 ? "" : "s"}`
                  : "Generate a dataset to see counts and sample rows."}
              </div>
            </div>

            <div className="relative shrink-0" ref={exportMenuRef}>
              <Button
                variant="outline"
                onClick={() => setShowExportMenu((current) => !current)}
                disabled={!results || results.totalCount === 0 || isGenerating || isExportLoading}
              >
                {isExportLoading ? "Exporting..." : "Export"}
              </Button>

              {showExportMenu ? (
                <div className="absolute right-0 z-10 mt-2 w-44 overflow-hidden border border-slate-200 bg-white shadow-lg">
                  <button
                    type="button"
                    className="block w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => handleExport("csv")}
                  >
                    Download CSV
                  </button>
                  <button
                    type="button"
                    className="block w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => handleExport("json")}
                  >
                    Download JSON
                  </button>
                  <button
                    type="button"
                    className="block w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => handleExport("xls")}
                  >
                    Download XLS
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {!results ? (
            <EmptyState
              title="No results yet"
              description="Choose your scope, optionally add filters, then generate the dataset."
            />
          ) : results.previewRows.length === 0 ? (
            <EmptyState
              title="No matching responses"
              description="Try widening the scope or removing one or more filters."
            />
          ) : (
            <div className="max-w-full overflow-x-auto border border-slate-200">
              <table className="w-max min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    {results.columns.map((column) => (
                      <th key={column.key} className="whitespace-nowrap px-3 py-1.5 font-medium">
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.previewRows.map((row) => (
                    <tr key={String(row.response_id)} className="border-b border-slate-100">
                      {results.columns.map((column) => (
                        <td key={column.key} className="whitespace-nowrap px-3 py-1.5 text-slate-800">
                          {row[column.key] === null || row[column.key] === undefined || row[column.key] === ""
                            ? "-"
                            : String(row[column.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
