import type { LookupTableName } from "@/lib/lookup-config";
import type { DatasetFieldValueType } from "@/lib/dataset-types";

export type DatasetFieldDefinition = {
  id: string;
  section: string;
  label: string;
  table: string;
  column: string;
  valueType: DatasetFieldValueType;
  lookupTable?: LookupTableName;
  exportKey: string;
  exportLabel: string;
};

export const datasetFieldCatalog: DatasetFieldDefinition[] = [
  {
    id: "bio.gender",
    section: "Bio",
    label: "Gender",
    table: "survey_response_bio",
    column: "gender_id",
    valueType: "lookup",
    lookupTable: "genders",
    exportKey: "gender",
    exportLabel: "Gender"
  },
  {
    id: "bio.disability",
    section: "Bio",
    label: "Disability",
    table: "survey_response_bio",
    column: "disability",
    valueType: "boolean",
    exportKey: "disability",
    exportLabel: "Disability"
  },
  {
    id: "geography.migrant",
    section: "Geography",
    label: "Migrant",
    table: "survey_response_geography",
    column: "migrant_status_id",
    valueType: "lookup",
    lookupTable: "migrant_statuses",
    exportKey: "migrant_status",
    exportLabel: "Migrant status"
  },
  {
    id: "geography.country",
    section: "Geography",
    label: "Country of Origin",
    table: "survey_response_geography",
    column: "country_id",
    valueType: "lookup",
    lookupTable: "countries",
    exportKey: "country_of_origin",
    exportLabel: "Country of origin"
  },
  {
    id: "socioeconomic.education",
    section: "Socioeconomic",
    label: "Education Level",
    table: "survey_response_socioeconomic",
    column: "education_level_id",
    valueType: "lookup",
    lookupTable: "education_levels",
    exportKey: "education_level",
    exportLabel: "Education level"
  },
  {
    id: "socioeconomic.income",
    section: "Socioeconomic",
    label: "Income",
    table: "survey_response_socioeconomic",
    column: "income",
    valueType: "lookup",
    lookupTable: "income_ranges",
    exportKey: "income",
    exportLabel: "Income"
  },
  {
    id: "socioeconomic.smart_device",
    section: "Socioeconomic",
    label: "Access to smart device",
    table: "survey_response_socioeconomic",
    column: "access_to_smart_device",
    valueType: "boolean",
    exportKey: "access_to_smart_device",
    exportLabel: "Access to smart device"
  },
  {
    id: "climate.climate_knowledge",
    section: "Climate",
    label: "Know of Climate Change",
    table: "survey_response_climate",
    column: "climate_knowledge",
    valueType: "boolean",
    exportKey: "climate_knowledge",
    exportLabel: "Know of climate change"
  },
  {
    id: "climate.weather_changes",
    section: "Climate",
    label: "Experienced weather pattern changes",
    table: "survey_response_climate",
    column: "home_weather_experience",
    valueType: "boolean",
    exportKey: "weather_changes",
    exportLabel: "Weather pattern changes"
  },
  {
    id: "climate.host_weather_changes",
    section: "Climate",
    label: "Experienced weather pattern changes - host country",
    table: "survey_response_climate",
    column: "host_weather_experience",
    valueType: "boolean",
    exportKey: "host_weather_changes",
    exportLabel: "Host weather pattern changes"
  },
  {
    id: "migration.future_migration",
    section: "Migration",
    label: "Future migration",
    table: "survey_response_migration",
    column: "future_migration",
    valueType: "boolean",
    exportKey: "future_migration",
    exportLabel: "Future migration"
  },
  {
    id: "policy.policy_awareness",
    section: "Policy",
    label: "Awareness of policies put in place by government for climate change",
    table: "survey_response_policy",
    column: "policy_awareness",
    valueType: "boolean",
    exportKey: "policy_awareness",
    exportLabel: "Policy awareness"
  },
  {
    id: "policy.discussions",
    section: "Policy",
    label: "Taken part in any climate change discussions with government leaders",
    table: "survey_response_policy",
    column: "participated_in_discussions",
    valueType: "boolean",
    exportKey: "participated_in_discussions",
    exportLabel: "Participated in discussions"
  }
];

export function getDatasetFieldById(fieldId: string) {
  return datasetFieldCatalog.find((field) => field.id === fieldId) ?? null;
}

export function getDatasetSections() {
  return [...new Set(datasetFieldCatalog.map((field) => field.section))];
}

export function getDatasetFieldsBySection(section: string) {
  return datasetFieldCatalog.filter((field) => field.section === section);
}

export const datasetExportColumns = [
  { key: "response_id", label: "Response ID" },
  { key: "survey_name", label: "Survey" },
  { key: "participant_name", label: "Participant" },
  { key: "age", label: "Age" },
  { key: "agent_name", label: "Agent" },
  { key: "submitted_at", label: "Submitted at" },
  ...datasetFieldCatalog.map((field) => ({
    key: field.exportKey,
    label: field.exportLabel
  }))
];
