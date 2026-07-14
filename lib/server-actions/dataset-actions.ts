"use server";

import { fullDatasetExportColumns } from "@/lib/dataset-export-columns";
import { fetchExportRows } from "@/lib/dataset-export-mapper";
import {
  datasetFieldCatalog,
  getDatasetFieldById
} from "@/lib/dataset-field-catalog";
import type {
  DatasetExportResult,
  DatasetFilter,
  DatasetLookupOption,
  DatasetPreviewResult,
  DatasetScope,
  DatasetSurveyOption
} from "@/lib/dataset-types";
import type { LookupTableName } from "@/lib/lookup-config";
import { supabaseServer } from "@/lib/supabase-server";

const PREVIEW_LIMIT = 10;

function intersectIds(currentIds: string[], nextIds: string[]) {
  const nextSet = new Set(nextIds);
  return currentIds.filter((id) => nextSet.has(id));
}

async function getScopedResponseIds(scope: DatasetScope) {
  let query = supabaseServer.from("survey_responses").select("id, submitted_at, created_at");

  if (scope.surveyId) {
    query = query.eq("survey_id", scope.surveyId);
  }

  if (scope.submittedOnly) {
    query = query.eq("isdraft", false);
  }

  const dateColumn = scope.submittedOnly ? "submitted_at" : "created_at";

  if (scope.dateFrom) {
    query = query.gte(dateColumn, `${scope.dateFrom}T00:00:00`);
  }

  if (scope.dateTo) {
    query = query.lte(dateColumn, `${scope.dateTo}T23:59:59`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => row.id);
}

async function filterResponseIds(responseIds: string[], filters: DatasetFilter[]) {
  let matchingIds = [...responseIds];

  for (const filter of filters) {
    const field = getDatasetFieldById(filter.fieldId);

    if (!field || !filter.value || matchingIds.length === 0) {
      continue;
    }

    let query = supabaseServer
      .from(field.table)
      .select("survey_response_id")
      .in("survey_response_id", matchingIds);

    if (field.valueType === "boolean") {
      query = query.eq(field.column, filter.value === "yes");
    } else {
      query = query.eq(field.column, filter.value);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const nextIds = (data ?? [])
      .map((row) => row.survey_response_id)
      .filter((id): id is string => typeof id === "string" && id.length > 0);

    matchingIds = intersectIds(matchingIds, nextIds);
  }

  return matchingIds;
}

async function buildDatasetResult(responseIds: string[], previewOnly = false) {
  const orderedIds = previewOnly ? responseIds.slice(0, PREVIEW_LIMIT) : responseIds;
  const rows = await fetchExportRows(orderedIds);

  return {
    totalCount: responseIds.length,
    rows,
    columns: fullDatasetExportColumns
  };
}

export async function fetchDatasetSurveyOptions(): Promise<DatasetSurveyOption[]> {
  const { data, error } = await supabaseServer.from("surveys").select("id, name").order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name
  }));
}

export async function fetchDatasetLookupOptions(tableName: LookupTableName): Promise<DatasetLookupOption[]> {
  const { data, error } = await supabaseServer.from(tableName).select("id, name").order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name
  }));
}

export async function previewDatasetReport({
  scope,
  filters
}: {
  scope: DatasetScope;
  filters: DatasetFilter[];
}): Promise<DatasetPreviewResult> {
  const scopedIds = await getScopedResponseIds(scope);
  const matchingIds = await filterResponseIds(scopedIds, filters);
  const result = await buildDatasetResult(matchingIds, true);

  return {
    totalCount: result.totalCount,
    previewRows: result.rows,
    columns: result.columns
  };
}

export async function exportDatasetReport({
  scope,
  filters
}: {
  scope: DatasetScope;
  filters: DatasetFilter[];
}): Promise<DatasetExportResult> {
  const scopedIds = await getScopedResponseIds(scope);
  const matchingIds = await filterResponseIds(scopedIds, filters);
  const result = await buildDatasetResult(matchingIds, false);

  return {
    totalCount: result.totalCount,
    rows: result.rows,
    columns: result.columns
  };
}

export async function fetchDatasetFieldCatalog() {
  return datasetFieldCatalog;
}
