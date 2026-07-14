import { supabaseServer } from "@/lib/supabase-server";
import { calculateAge } from "@/lib/utility-functions";

type NamedRelation = Array<{ name: string | null }> | { name: string | null } | null | undefined;

type JunctionRow = {
  is_host?: boolean | null;
  hazard_type?: NamedRelation;
  crop_type?: NamedRelation;
  conflict_type?: NamedRelation;
};

export type ResponseExportRecord = {
  id: string;
  survey_id: string;
  submitted_at: string | null;
  created_at: string | null;
  isdraft: boolean | null;
  sync_status: string | null;
  survey?: Array<{ name: string | null; location: string | null }> | { name: string | null; location: string | null } | null;
  agent?: Array<{ full_name: string | null }> | { full_name: string | null } | null;
  bio?:
    | Array<{
        first_name: string | null;
        middle_name: string | null;
        last_name: string | null;
        date_of_birth: string | null;
        disability: boolean | null;
        phone_number: string | null;
        id_number: string | null;
        gender?: NamedRelation;
        disability_type?: NamedRelation;
        id_type?: NamedRelation;
        bio_languages?: Array<{ language?: NamedRelation }> | null;
      }>
    | {
        first_name: string | null;
        middle_name: string | null;
        last_name: string | null;
        date_of_birth: string | null;
        disability: boolean | null;
        phone_number: string | null;
        id_number: string | null;
        gender?: NamedRelation;
        disability_type?: NamedRelation;
        id_type?: NamedRelation;
        bio_languages?: Array<{ language?: NamedRelation }> | null;
      }
    | null;
  geography?:
    | Array<{
        point_of_entry: string | null;
        address: string | null;
        migrant_status?: NamedRelation;
        country?: NamedRelation;
      }>
    | {
        point_of_entry: string | null;
        address: string | null;
        migrant_status?: NamedRelation;
        country?: NamedRelation;
      }
    | null;
  socioeconomic?:
    | Array<{
        household_size: number | null;
        occupation: string | null;
        skills: string | null;
        access_to_smart_device: boolean | null;
        religion?: NamedRelation;
        education_level?: NamedRelation;
        income?: NamedRelation;
      }>
    | {
        household_size: number | null;
        occupation: string | null;
        skills: string | null;
        access_to_smart_device: boolean | null;
        religion?: NamedRelation;
        education_level?: NamedRelation;
        income?: NamedRelation;
      }
    | null;
  climate?:
    | Array<{
        climate_knowledge: boolean | null;
        knowledge_text: string | null;
        home_weather_experience: boolean | null;
        home_weather_description: string | null;
        host_weather_experience: boolean | null;
        host_weather_description: string | null;
      }>
    | {
        climate_knowledge: boolean | null;
        knowledge_text: string | null;
        home_weather_experience: boolean | null;
        home_weather_description: string | null;
        host_weather_experience: boolean | null;
        host_weather_description: string | null;
      }
    | null;
  hazards?:
    | Array<{
        frequency_per_year: string | null;
        host_frequency_per_year: string | null;
        livelihood_impact: string | null;
        hazard_items?: JunctionRow[] | null;
      }>
    | {
        frequency_per_year: string | null;
        host_frequency_per_year: string | null;
        livelihood_impact: string | null;
        hazard_items?: JunctionRow[] | null;
      }
    | null;
  agriculture?:
    | Array<{
        participates: boolean | null;
        host_activities_impacted: boolean | null;
        home_participates: boolean | null;
        home_activities_impacted: boolean | null;
        host_produce_impact: string | null;
        home_produce_impact: string | null;
        climate_hazard_impact: string | null;
        hazards?: JunctionRow[] | null;
        crops?: JunctionRow[] | null;
      }>
    | {
        participates: boolean | null;
        host_activities_impacted: boolean | null;
        home_participates: boolean | null;
        home_activities_impacted: boolean | null;
        host_produce_impact: string | null;
        home_produce_impact: string | null;
        climate_hazard_impact: string | null;
        hazards?: JunctionRow[] | null;
        crops?: JunctionRow[] | null;
      }
    | null;
  migration?:
    | Array<{
        migration_reason: string | null;
        future_migration: boolean | null;
        moving_likelihood: number | null;
        migration_type?: NamedRelation;
      }>
    | {
        migration_reason: string | null;
        future_migration: boolean | null;
        moving_likelihood: number | null;
        migration_type?: NamedRelation;
      }
    | null;
  conflict?:
    | Array<{
        climate_conflict_exposure: boolean | null;
        gender_based_violence: boolean | null;
        future_conflict_exacerbation: boolean | null;
        community_resilience: string | null;
        resolution_mechanisms: string | null;
        conflicts?: Array<{ conflict_type?: NamedRelation }> | null;
      }>
    | {
        climate_conflict_exposure: boolean | null;
        gender_based_violence: boolean | null;
        future_conflict_exacerbation: boolean | null;
        community_resilience: string | null;
        resolution_mechanisms: string | null;
        conflicts?: Array<{ conflict_type?: NamedRelation }> | null;
      }
    | null;
  policy?:
    | Array<{
        government_response_rating: number | null;
        home_government_response_rating: number | null;
        community_resilience_rating: number | null;
        policy_awareness: boolean | null;
        participated_in_discussions: boolean | null;
        discussion_methods: string | null;
      }>
    | {
        government_response_rating: number | null;
        home_government_response_rating: number | null;
        community_resilience_rating: number | null;
        policy_awareness: boolean | null;
        participated_in_discussions: boolean | null;
        discussion_methods: string | null;
      }
    | null;
};

function resolveNestedName(value: unknown) {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    const first = value[0] as { name?: string | null } | undefined;
    return first?.name ?? null;
  }

  if (typeof value === "object" && value !== null && "name" in value) {
    return (value as { name?: string | null }).name ?? null;
  }

  return null;
}

function resolveNestedRecord<T>(value: T | T[] | null | undefined) {
  if (!value) {
    return null;
  }

  return Array.isArray(value) ? value[0] ?? null : value;
}

function resolveSurveyField(
  survey: ResponseExportRecord["survey"],
  field: "name" | "location"
) {
  const record = resolveNestedRecord(survey);
  return record?.[field] ?? null;
}

function formatBoolean(value: boolean | null | undefined) {
  if (value === true) {
    return "Yes";
  }

  if (value === false) {
    return "No";
  }

  return null;
}

function joinJunctionNames(rows: JunctionRow[] | null | undefined, options?: { isHost?: boolean }) {
  if (!rows?.length) {
    return null;
  }

  const names = rows
    .filter((row) => options?.isHost === undefined || row.is_host === options.isHost)
    .map((row) => resolveNestedName(row.hazard_type) ?? resolveNestedName(row.crop_type) ?? resolveNestedName(row.conflict_type))
    .filter((name): name is string => Boolean(name));

  return names.length > 0 ? names.join("; ") : null;
}

function extractLanguageNames(bio: ResponseExportRecord["bio"]) {
  const record = resolveNestedRecord(bio);

  if (!record?.bio_languages?.length) {
    return null;
  }

  const names = record.bio_languages
    .map((entry) => resolveNestedName(entry.language))
    .filter((name): name is string => Boolean(name));

  return names.length > 0 ? names.join("; ") : null;
}

function resolveParticipantName(bio: ResponseExportRecord["bio"]) {
  const record = resolveNestedRecord(bio);

  if (!record) {
    return null;
  }

  return (
    [record.first_name, record.middle_name, record.last_name]
      .filter((part): part is string => Boolean(part && part.trim()))
      .join(" ")
      .trim() || null
  );
}

export function mapResponseToExportRow(record: ResponseExportRecord) {
  const bio = resolveNestedRecord(record.bio);
  const geography = resolveNestedRecord(record.geography);
  const socioeconomic = resolveNestedRecord(record.socioeconomic);
  const climate = resolveNestedRecord(record.climate);
  const hazards = resolveNestedRecord(record.hazards);
  const agriculture = resolveNestedRecord(record.agriculture);
  const migration = resolveNestedRecord(record.migration);
  const conflict = resolveNestedRecord(record.conflict);
  const policy = resolveNestedRecord(record.policy);
  const age = bio?.date_of_birth ? calculateAge(bio.date_of_birth) : null;

  return {
    response_id: record.id,
    survey_id: record.survey_id,
    survey_name: resolveSurveyField(record.survey, "name"),
    survey_location: resolveSurveyField(record.survey, "location"),
    participant_name: resolveParticipantName(record.bio),
    first_name: bio?.first_name ?? null,
    middle_name: bio?.middle_name ?? null,
    last_name: bio?.last_name ?? null,
    age,
    date_of_birth: bio?.date_of_birth ?? null,
    agent_name: resolveNestedName(record.agent),
    submitted_at: record.submitted_at,
    created_at: record.created_at,
    is_draft: formatBoolean(record.isdraft),
    sync_status: record.sync_status,
    gender: resolveNestedName(bio?.gender),
    disability: formatBoolean(bio?.disability),
    disability_type: resolveNestedName(bio?.disability_type),
    phone_number: bio?.phone_number ?? null,
    languages: extractLanguageNames(record.bio),
    id_type: resolveNestedName(bio?.id_type),
    id_number: bio?.id_number ?? null,
    migrant_status: resolveNestedName(geography?.migrant_status),
    country_of_origin: resolveNestedName(geography?.country),
    point_of_entry: geography?.point_of_entry ?? null,
    address: geography?.address ?? null,
    household_size: socioeconomic?.household_size ?? null,
    religion: resolveNestedName(socioeconomic?.religion),
    education_level: resolveNestedName(socioeconomic?.education_level),
    occupation: socioeconomic?.occupation ?? null,
    income: resolveNestedName(socioeconomic?.income),
    skills: socioeconomic?.skills ?? null,
    access_to_smart_device: formatBoolean(socioeconomic?.access_to_smart_device),
    climate_knowledge: formatBoolean(climate?.climate_knowledge),
    climate_knowledge_text: climate?.knowledge_text ?? null,
    weather_changes: formatBoolean(climate?.home_weather_experience),
    weather_changes_text: climate?.home_weather_description ?? null,
    host_weather_changes: formatBoolean(climate?.host_weather_experience),
    host_weather_changes_text: climate?.host_weather_description ?? null,
    home_hazards: joinJunctionNames(hazards?.hazard_items ?? null, { isHost: false }),
    host_hazards: joinJunctionNames(hazards?.hazard_items ?? null, { isHost: true }),
    home_frequency: hazards?.frequency_per_year ?? null,
    host_frequency: hazards?.host_frequency_per_year ?? null,
    livelihood_impact: hazards?.livelihood_impact ?? null,
    participates: formatBoolean(agriculture?.participates),
    farmer_impacted: formatBoolean(agriculture?.host_activities_impacted),
    hazard_name: joinJunctionNames(agriculture?.hazards ?? null, { isHost: true }),
    produce_impact: agriculture?.host_produce_impact ?? agriculture?.climate_hazard_impact ?? null,
    host_crops: joinJunctionNames(agriculture?.crops ?? null, { isHost: true }),
    home_participates: formatBoolean(agriculture?.home_participates),
    home_farmer_impacted: formatBoolean(agriculture?.home_activities_impacted),
    home_hazard_name: joinJunctionNames(agriculture?.hazards ?? null, { isHost: false }),
    home_produce_impact: agriculture?.home_produce_impact ?? null,
    home_crops: joinJunctionNames(agriculture?.crops ?? null, { isHost: false }),
    hazards_cause_move: migration?.migration_reason ?? null,
    hazards_possible_move: formatBoolean(migration?.future_migration),
    possible_location: resolveNestedName(migration?.migration_type),
    likelihood: migration?.moving_likelihood ?? null,
    conflict_exposure: formatBoolean(conflict?.climate_conflict_exposure),
    conflict_types: joinJunctionNames(
      (conflict?.conflicts ?? []).map((row) => ({
        conflict_type: row.conflict_type
      })) as JunctionRow[]
    ),
    gbv: formatBoolean(conflict?.gender_based_violence),
    community_resilience: conflict?.community_resilience ?? null,
    future_conflict: formatBoolean(conflict?.future_conflict_exacerbation),
    resolution_mechanisms: conflict?.resolution_mechanisms ?? null,
    government_response_host: policy?.government_response_rating ?? null,
    government_response_home: policy?.home_government_response_rating ?? null,
    participated_in_discussions: formatBoolean(policy?.participated_in_discussions),
    community_resilience_policy: policy?.community_resilience_rating ?? null,
    policy_awareness: formatBoolean(policy?.policy_awareness),
    raise_issues: policy?.discussion_methods ?? null
  };
}

export async function fetchExportRows(responseIds: string[]) {
  if (responseIds.length === 0) {
    return [];
  }

  const { data, error } = await supabaseServer
    .from("survey_responses")
    .select(
      `
      id,
      survey_id,
      submitted_at,
      created_at,
      isdraft,
      sync_status,
      survey:surveys(name, location),
      agent:profile(full_name),
      bio:survey_response_bio(
        first_name,
        middle_name,
        last_name,
        date_of_birth,
        disability,
        phone_number,
        id_number,
        gender:genders(name),
        disability_type:disability_types(name),
        id_type:id_types(name),
        bio_languages:survey_response_bio_languages(language:languages(name))
      ),
      geography:survey_response_geography(
        point_of_entry,
        address,
        migrant_status:migrant_statuses(name),
        country:countries(name)
      ),
      socioeconomic:survey_response_socioeconomic(
        household_size,
        occupation,
        skills,
        access_to_smart_device,
        religion:religions(name),
        education_level:education_levels(name),
        income:income_ranges(name)
      ),
      climate:survey_response_climate(
        climate_knowledge,
        knowledge_text,
        home_weather_experience,
        home_weather_description,
        host_weather_experience,
        host_weather_description
      ),
      hazards:survey_response_hazards(
        frequency_per_year,
        host_frequency_per_year,
        livelihood_impact,
        hazard_items:survey_response_hazards_harzards(is_host, hazard_type:hazard_types(name))
      ),
      agriculture:survey_response_agriculture(
        participates,
        host_activities_impacted,
        home_participates,
        home_activities_impacted,
        host_produce_impact,
        home_produce_impact,
        climate_hazard_impact,
        hazards:survey_response_agriculture_harzards(is_host, hazard_type:hazard_types(name)),
        crops:survey_response_agriculture_crops(is_host, crop_type:crop_types(name))
      ),
      migration:survey_response_migration(
        migration_reason,
        future_migration,
        moving_likelihood,
        migration_type:migration_types(name)
      ),
      conflict:survey_response_conflict(
        climate_conflict_exposure,
        gender_based_violence,
        future_conflict_exacerbation,
        community_resilience,
        resolution_mechanisms,
        conflicts:survey_response_conflict_conflicts(conflict_type:conflict_types(name))
      ),
      policy:survey_response_policy(
        government_response_rating,
        home_government_response_rating,
        community_resilience_rating,
        policy_awareness,
        participated_in_discussions,
        discussion_methods
      )
    `
    )
    .in("id", responseIds)
    .order("submitted_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as ResponseExportRecord[]).map(mapResponseToExportRow);
}
