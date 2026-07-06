export const lookupTableNames = [
  "countries",
  "languages",
  "id_types",
  "migrant_statuses",
  "religions",
  "education_levels",
  "hazard_types",
  "crop_types",
  "genders",
  "disability_types",
  "conflict_types",
  "income_ranges",
  "migration_types",
  "point_of_entry"
] as const;

export type LookupTableName = (typeof lookupTableNames)[number];
