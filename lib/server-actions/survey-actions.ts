"use server";

import { supabaseServer } from "@/lib/supabase-server";
import { calculateAge } from "@/lib/utility-functions";

export type SurveyRow = {
  id: string;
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

export type SurveyListResult = {
  surveys: SurveyRow[];
  totalCount: number;
};

type SurveyRecordWithAgent = {
  id: string;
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

function resolveAgentName(agent: SurveyRecordWithAgent["agent"]) {
  if (!agent) {
    return null;
  }

  if (Array.isArray(agent)) {
    return agent[0]?.full_name ?? null;
  }

  return agent.full_name ?? null;
}

function resolveParticipantName(
  bio: SurveyRecordWithAgent["bio"]
): string | null {
  if (!bio) {
    return null;
  }

  const bioRecord = Array.isArray(bio) ? bio[0] : bio;

  if (!bioRecord) {
    return null;
  }

  return [bioRecord.first_name, bioRecord.middle_name, bioRecord.last_name]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ")
    .trim()
    .replace(/\s+/g, " ")
    .trim()
    || null;
}

function resolveParticipantGender(bio: SurveyRecordWithAgent["bio"]) {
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

function resolveParticipantAge(bio: SurveyRecordWithAgent["bio"]) {
  if (!bio) {
    return null;
  }

  const bioRecord = Array.isArray(bio) ? bio[0] : bio;

  if (!bioRecord?.date_of_birth) {
    return null;
  }

  return calculateAge(bioRecord.date_of_birth);
}

export type SurveySectionName =
  | "survey_bio"
  | "survey_geography"
  | "survey_socioeconomic"
  | "survey_climate"
  | "survey_hazards"
  | "survey_hazards_harzards"
  | "survey_agriculture"
  | "survey_agriculture_crops"
  | "survey_agriculture_harzards"
  | "survey_migration"
  | "survey_conflict"
  | "survey_conflict_conflicts"
  | "survey_policy"
  | "sync_queue";

type SurveySectionFilter = {
  surveyId?: string;
};

export type SurveySectionRow = Record<string, unknown>;

function normalizeSurveyId(surveyId: string) {
  const normalizedSurveyId = surveyId.trim();

  if (!normalizedSurveyId) {
    throw new Error("Survey id is required.");
  }

  return normalizedSurveyId;
}

function getSectionTableName(section: SurveySectionName) {
  return section;
}

function buildSurveySearchClause(search: string) {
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

export async function getAllSurveys({
  search = "",
  page = 1,
  pageSize = 10
}: {
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<SurveyListResult> {
  const rangeStart = (page - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize - 1;
  const searchClause = buildSurveySearchClause(search);

  let query = supabaseServer
    .from("surveys")
    .select(
      "id, agent_id, isdraft, started_at, completed_at, sync_status, created_at, updated_at, agent:profile(full_name), bio:survey_bio(first_name, middle_name, last_name, date_of_birth, gender:genders(name))",
      {
      count: "exact"
      }
    )
    .order("created_at", { ascending: false })
    .range(rangeStart, rangeEnd);

  if (searchClause) {
    query = query.or(searchClause);
  }

  const { data, error, count } = await query;
  const surveyRows = (data ?? []) as SurveyRecordWithAgent[];

  if (error) {
    throw new Error(error.message);
  }

  return {
    surveys: surveyRows.map((row) => ({
      id: row.id,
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
    })),
    totalCount: count ?? 0
  };
}

export async function getSurvey(surveyId: string): Promise<SurveyRow | null> {
  const normalizedSurveyId = normalizeSurveyId(surveyId);

  const { data, error } = await supabaseServer
    .from("surveys")
    .select(
      "id, agent_id, isdraft, started_at, completed_at, sync_status, created_at, updated_at, agent:profile(full_name), bio:survey_bio(first_name, middle_name, last_name, date_of_birth, gender:genders(name))"
    )
    .eq("id", normalizedSurveyId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const surveyRow = data as SurveyRecordWithAgent | null;

  if (!surveyRow) {
    return null;
  }

  return {
    id: surveyRow.id,
    agent_id: surveyRow.agent_id,
    agent_name: resolveAgentName(surveyRow.agent),
    participant_name: resolveParticipantName(surveyRow.bio),
    participant_gender: resolveParticipantGender(surveyRow.bio),
    participant_age: resolveParticipantAge(surveyRow.bio),
    isdraft: surveyRow.isdraft,
    started_at: surveyRow.started_at,
    completed_at: surveyRow.completed_at,
    sync_status: surveyRow.sync_status,
    created_at: surveyRow.created_at,
    updated_at: surveyRow.updated_at
  };
}

export async function getSurveySection<T extends Record<string, unknown> = Record<string, unknown>>(
  section: SurveySectionName,
  { surveyId }: SurveySectionFilter = {}
): Promise<T[]> {
  const tableName = getSectionTableName(section);
  let query = supabaseServer.from(tableName).select("*");

  if (surveyId) {
    query = query.eq("survey_id", normalizeSurveyId(surveyId));
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export async function deleteSurvey(surveyId: string): Promise<{ id: string }> {
  const normalizedSurveyId = normalizeSurveyId(surveyId);

  const { error } = await supabaseServer.from("surveys").delete().eq("id", normalizedSurveyId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: normalizedSurveyId };
}
