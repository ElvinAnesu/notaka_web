"use server";

import { supabaseServer } from "@/lib/supabase-server";
import { calculateAge } from "@/lib/utility-functions";

export type ParentSurveyRow = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  created_by: string;
  creator_name: string | null;
  created_at: string | null;
  updated_at: string | null;
  response_count: number;
};

export type ParentSurveyListResult = {
  surveys: ParentSurveyRow[];
  totalCount: number;
};

export type SurveyResponseRow = {
  id: string;
  survey_id: string;
  agent_id: string | null;
  agent_name: string | null;
  participant_name: string | null;
  participant_gender: string | null;
  participant_age: number | null;
  isdraft: boolean | null;
  started_at: string | null;
  completed_at: string | null;
  sync_status: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type SurveyResponseListResult = {
  responses: SurveyResponseRow[];
  totalCount: number;
};

type SurveyResponseRecordWithAgent = {
  id: string;
  survey_id: string;
  agent_id: string | null;
  isdraft: boolean | null;
  started_at: string | null;
  completed_at: string | null;
  sync_status: string | null;
  created_at: string | null;
  updated_at: string | null;
  agent?: Array<{ full_name: string | null }> | { full_name: string | null } | null;
  bio?:
    | Array<{
        first_name: string | null;
        middle_name: string | null;
        last_name: string | null;
        date_of_birth: string | null;
        gender?: Array<{ name: string | null }> | { name: string | null } | null;
      }>
    | {
        first_name: string | null;
        middle_name: string | null;
        last_name: string | null;
        date_of_birth: string | null;
        gender?: Array<{ name: string | null }> | { name: string | null } | null;
      }
    | null;
};

type ParentSurveyRecord = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  created_by: string;
  created_at: string | null;
  updated_at: string | null;
  creator?: Array<{ full_name: string | null }> | { full_name: string | null } | null;
  survey_responses?: Array<{ count: number }> | { count: number } | null;
};

function resolveAgentName(agent: SurveyResponseRecordWithAgent["agent"]) {
  if (!agent) {
    return null;
  }

  if (Array.isArray(agent)) {
    return agent[0]?.full_name ?? null;
  }

  return agent.full_name ?? null;
}

function resolveCreatorName(creator: ParentSurveyRecord["creator"]) {
  if (!creator) {
    return null;
  }

  if (Array.isArray(creator)) {
    return creator[0]?.full_name ?? null;
  }

  return creator.full_name ?? null;
}

function resolveResponseCount(responses: ParentSurveyRecord["survey_responses"]) {
  if (!responses) {
    return 0;
  }

  if (Array.isArray(responses)) {
    return responses[0]?.count ?? 0;
  }

  return responses.count ?? 0;
}

function resolveParticipantName(bio: SurveyResponseRecordWithAgent["bio"]): string | null {
  if (!bio) {
    return null;
  }

  const bioRecord = Array.isArray(bio) ? bio[0] : bio;

  if (!bioRecord) {
    return null;
  }

  return (
    [bioRecord.first_name, bioRecord.middle_name, bioRecord.last_name]
      .filter((part): part is string => Boolean(part && part.trim()))
      .join(" ")
      .trim()
      .replace(/\s+/g, " ")
      .trim() || null
  );
}

function resolveParticipantGender(bio: SurveyResponseRecordWithAgent["bio"]) {
  if (!bio) {
    return null;
  }

  const bioRecord = Array.isArray(bio) ? bio[0] : bio;

  if (!bioRecord) {
    return null;
  }

  const gender = bioRecord.gender;

  if (!gender) {
    return null;
  }

  if (Array.isArray(gender)) {
    return gender[0]?.name ?? null;
  }

  return gender.name ?? null;
}

function resolveParticipantAge(bio: SurveyResponseRecordWithAgent["bio"]) {
  if (!bio) {
    return null;
  }

  const bioRecord = Array.isArray(bio) ? bio[0] : bio;

  if (!bioRecord?.date_of_birth) {
    return null;
  }

  return calculateAge(bioRecord.date_of_birth);
}

function mapSurveyResponseRow(row: SurveyResponseRecordWithAgent): SurveyResponseRow {
  return {
    id: row.id,
    survey_id: row.survey_id,
    agent_id: row.agent_id,
    agent_name: resolveAgentName(row.agent),
    participant_name: resolveParticipantName(row.bio),
    participant_gender: resolveParticipantGender(row.bio),
    participant_age: resolveParticipantAge(row.bio),
    isdraft: row.isdraft,
    started_at: row.started_at,
    completed_at: row.completed_at,
    sync_status: row.sync_status,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export type SurveySectionName =
  | "survey_response_bio"
  | "survey_response_geography"
  | "survey_response_socioeconomic"
  | "survey_response_climate"
  | "survey_response_hazards"
  | "survey_response_hazards_harzards"
  | "survey_response_agriculture"
  | "survey_response_agriculture_crops"
  | "survey_response_agriculture_harzards"
  | "survey_response_migration"
  | "survey_response_conflict"
  | "survey_response_conflict_conflicts"
  | "survey_response_policy"
  | "sync_queue";

type SurveySectionFilter = {
  surveyResponseId?: string;
};

type JunctionSectionConfig = {
  parentTable: SurveySectionName;
  junctionFk: string;
};

const JUNCTION_VIA_PARENT: Partial<Record<SurveySectionName, JunctionSectionConfig>> = {
  survey_response_hazards_harzards: {
    parentTable: "survey_response_hazards",
    junctionFk: "survey_response_hazard_id"
  },
  survey_response_agriculture_crops: {
    parentTable: "survey_response_agriculture",
    junctionFk: "survey_response_agriculture_id"
  },
  survey_response_agriculture_harzards: {
    parentTable: "survey_response_agriculture",
    junctionFk: "survey_response_agriculture_id"
  },
  survey_response_conflict_conflicts: {
    parentTable: "survey_response_conflict",
    junctionFk: "survey_response_conflict_id"
  }
};

export type SurveySectionRow = Record<string, unknown>;

function normalizeId(id: string, label: string) {
  const normalizedId = id.trim();

  if (!normalizedId) {
    throw new Error(`${label} is required.`);
  }

  return normalizedId;
}

function buildParentSurveySearchClause(search: string) {
  const sanitized = search.trim().replace(/[%_,()]/g, " ");
  const normalized = sanitized.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "";
  }

  return [
    `id.ilike.%${normalized}%`,
    `name.ilike.%${normalized}%`,
    `description.ilike.%${normalized}%`,
    `location.ilike.%${normalized}%`
  ].join(",");
}

function buildSurveyResponseSearchClause(search: string) {
  const sanitized = search.trim().replace(/[%_,()]/g, " ");
  const normalized = sanitized.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "";
  }

  return [
    `id.ilike.%${normalized}%`,
    `agent_id.ilike.%${normalized}%`,
    `sync_status.ilike.%${normalized}%`
  ].join(",");
}

export async function getAllParentSurveys({
  search = "",
  page = 1,
  pageSize = 10
}: {
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<ParentSurveyListResult> {
  const rangeStart = (page - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize - 1;
  const searchClause = buildParentSurveySearchClause(search);

  let query = supabaseServer
    .from("surveys")
    .select(
      "id, name, description, location, created_by, created_at, updated_at, creator:profile(full_name), survey_responses(count)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(rangeStart, rangeEnd);

  if (searchClause) {
    query = query.or(searchClause);
  }

  const { data, error, count } = await query;
  const surveyRows = (data ?? []) as ParentSurveyRecord[];

  if (error) {
    throw new Error(error.message);
  }

  return {
    surveys: surveyRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      location: row.location,
      created_by: row.created_by,
      creator_name: resolveCreatorName(row.creator),
      created_at: row.created_at,
      updated_at: row.updated_at,
      response_count: resolveResponseCount(row.survey_responses)
    })),
    totalCount: count ?? 0
  };
}

export async function getParentSurvey(surveyId: string): Promise<ParentSurveyRow | null> {
  const normalizedSurveyId = normalizeId(surveyId, "Survey id");

  const { data, error } = await supabaseServer
    .from("surveys")
    .select(
      "id, name, description, location, created_by, created_at, updated_at, creator:profile(full_name), survey_responses(count)"
    )
    .eq("id", normalizedSurveyId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const surveyRow = data as ParentSurveyRecord | null;

  if (!surveyRow) {
    return null;
  }

  return {
    id: surveyRow.id,
    name: surveyRow.name,
    description: surveyRow.description,
    location: surveyRow.location,
    created_by: surveyRow.created_by,
    creator_name: resolveCreatorName(surveyRow.creator),
    created_at: surveyRow.created_at,
    updated_at: surveyRow.updated_at,
    response_count: resolveResponseCount(surveyRow.survey_responses)
  };
}

export async function deleteParentSurvey(surveyId: string): Promise<{ id: string }> {
  const normalizedSurveyId = normalizeId(surveyId, "Survey id");

  const { error } = await supabaseServer.from("surveys").delete().eq("id", normalizedSurveyId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: normalizedSurveyId };
}

export async function getSurveyResponses({
  parentSurveyId,
  search = "",
  page = 1,
  pageSize = 10
}: {
  parentSurveyId: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<SurveyResponseListResult> {
  const normalizedParentSurveyId = normalizeId(parentSurveyId, "Parent survey id");
  const rangeStart = (page - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize - 1;
  const searchClause = buildSurveyResponseSearchClause(search);

  let query = supabaseServer
    .from("survey_responses")
    .select(
      "id, survey_id, agent_id, isdraft, started_at, completed_at, sync_status, created_at, updated_at, agent:profile(full_name), bio:survey_response_bio(first_name, middle_name, last_name, date_of_birth, gender:genders(name))",
      { count: "exact" }
    )
    .eq("survey_id", normalizedParentSurveyId)
    .order("created_at", { ascending: false })
    .range(rangeStart, rangeEnd);

  if (searchClause) {
    query = query.or(searchClause);
  }

  const { data, error, count } = await query;
  const responseRows = (data ?? []) as SurveyResponseRecordWithAgent[];

  if (error) {
    throw new Error(error.message);
  }

  return {
    responses: responseRows.map(mapSurveyResponseRow),
    totalCount: count ?? 0
  };
}

export async function getSurveyResponse(responseId: string): Promise<SurveyResponseRow | null> {
  const normalizedResponseId = normalizeId(responseId, "Survey response id");

  const { data, error } = await supabaseServer
    .from("survey_responses")
    .select(
      "id, survey_id, agent_id, isdraft, started_at, completed_at, sync_status, created_at, updated_at, agent:profile(full_name), bio:survey_response_bio(first_name, middle_name, last_name, date_of_birth, gender:genders(name))"
    )
    .eq("id", normalizedResponseId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const responseRow = data as SurveyResponseRecordWithAgent | null;

  if (!responseRow) {
    return null;
  }

  return mapSurveyResponseRow(responseRow);
}

async function fetchJunctionSectionRows<T extends Record<string, unknown>>(
  section: SurveySectionName,
  config: JunctionSectionConfig,
  surveyResponseId: string
): Promise<T[]> {
  const { data: parentRows, error: parentError } = await supabaseServer
    .from(config.parentTable)
    .select("id")
    .eq("survey_response_id", surveyResponseId);

  if (parentError) {
    throw new Error(parentError.message);
  }

  const parentIds = (parentRows ?? []).map((row) => row.id).filter(Boolean);

  if (parentIds.length === 0) {
    return [];
  }

  const { data, error } = await supabaseServer
    .from(section)
    .select("*")
    .in(config.junctionFk, parentIds);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export async function getSurveySection<T extends Record<string, unknown> = Record<string, unknown>>(
  section: SurveySectionName,
  { surveyResponseId }: SurveySectionFilter = {}
): Promise<T[]> {
  if (surveyResponseId) {
    const normalizedSurveyResponseId = normalizeId(surveyResponseId, "Survey response id");
    const junctionConfig = JUNCTION_VIA_PARENT[section];

    if (junctionConfig) {
      return fetchJunctionSectionRows<T>(section, junctionConfig, normalizedSurveyResponseId);
    }

    const { data, error } = await supabaseServer
      .from(section)
      .select("*")
      .eq("survey_response_id", normalizedSurveyResponseId);

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []) as T[];
  }

  const { data, error } = await supabaseServer.from(section).select("*");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export async function deleteSurveyResponse(responseId: string): Promise<{ id: string }> {
  const normalizedResponseId = normalizeId(responseId, "Survey response id");

  const { error } = await supabaseServer
    .from("survey_responses")
    .delete()
    .eq("id", normalizedResponseId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: normalizedResponseId };
}
