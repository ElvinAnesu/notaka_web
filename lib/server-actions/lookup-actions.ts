"use server";

import { supabaseServer } from "@/lib/supabase-server";
import type { LookupTableName } from "@/lib/lookup-config";

export type LookupRow = {
  id: string;
  name: string;
};

export type FetchLookUpsParams = {
  tableName: LookupTableName;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type CreateLookUpInput = {
  tableName: LookupTableName;
  name: string;
};

export type UpdateLookUpInput = {
  tableName: LookupTableName;
  id: string;
  name: string;
};

export type DeleteLookUpInput = {
  tableName: LookupTableName;
  id: string;
};

export type FetchLookUpsResult = {
  rows: LookupRow[];
  totalCount: number;
};

function normalizeLookupName(name: string) {
  return name.trim();
}

function validateLookupName(name: string) {
  const normalizedName = normalizeLookupName(name);

  if (!normalizedName) {
    throw new Error("Lookup name is required.");
  }

  return normalizedName;
}

function buildLookupSearchClause(search: string) {
  const sanitized = search.trim().replace(/[%_,()]/g, " ");
  const normalized = sanitized.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "";
  }

  return [`id.ilike.%${normalized}%`, `name.ilike.%${normalized}%`].join(",");
}

export async function fetchLookUps({
  tableName,
  search = "",
  page = 1,
  pageSize = 10
}: FetchLookUpsParams): Promise<FetchLookUpsResult> {
  const rangeStart = (page - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize - 1;
  const searchClause = buildLookupSearchClause(search);

  let query = supabaseServer
    .from(tableName)
    .select("id, name", { count: "exact" })
    .order("name", { ascending: true })
    .range(rangeStart, rangeEnd);

  if (searchClause) {
    query = query.or(searchClause);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return {
    rows: data ?? [],
    totalCount: count ?? 0
  };
}

export async function createLookUp({ tableName, name }: CreateLookUpInput): Promise<LookupRow> {
  const normalizedName = validateLookupName(name);

  const { data, error } = await supabaseServer
    .from(tableName)
    .insert({
      name: normalizedName
    })
    .select("id, name")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Lookup value was not created.");
  }

  return data;
}

export async function updateLookUp({ tableName, id, name }: UpdateLookUpInput): Promise<LookupRow> {
  const normalizedId = id.trim();
  const normalizedName = validateLookupName(name);

  if (!normalizedId) {
    throw new Error("Lookup id is required.");
  }

  const { data, error } = await supabaseServer
    .from(tableName)
    .update({
      name: normalizedName
    })
    .eq("id", normalizedId)
    .select("id, name")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Lookup value was not updated.");
  }

  return data;
}

export async function deleteLookUp({ tableName, id }: DeleteLookUpInput): Promise<{ id: string }> {
  const normalizedId = id.trim();

  if (!normalizedId) {
    throw new Error("Lookup id is required.");
  }

  const { error } = await supabaseServer.from(tableName).delete().eq("id", normalizedId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: normalizedId };
}
