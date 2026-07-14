import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell, Button, Card, SectionHeading } from "@/components/ui";
import {
  getParentSurvey,
  getSurveyResponse,
  getSurveySection,
  type SurveySectionRow
} from "@/lib/server-actions/survey-actions";

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.map((entry) => formatValue(entry)).join(", ");
  }

  return String(value);
}

function combineName(row: SurveySectionRow | undefined): string {
  if (!row) {
    return "-";
  }

  return (
    [row.first_name, row.middle_name, row.last_name]
      .map((part) => formatValue(part))
      .filter((part) => part !== "-")
      .join(" ") || "-"
  );
}

export default async function SurveyResponseDetailsPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string; responseId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const [{ id, responseId }, query] = await Promise.all([params, searchParams]);
  const decodedSurveyId = decodeURIComponent(id);
  const decodedResponseId = decodeURIComponent(responseId);

  const [parentSurvey, response] = await Promise.all([
    getParentSurvey(decodedSurveyId),
    getSurveyResponse(decodedResponseId)
  ]);

  if (!parentSurvey || !response || response.survey_id !== decodedSurveyId) {
    notFound();
  }

  const [
    bioRows,
    geographyRows,
    socioeconomicRows,
    climateRows,
    hazardsRows,
    hazardLinksRows,
    agricultureRows,
    agricultureCropsRows,
    agricultureHazardsRows,
    migrationRows,
    conflictRows,
    conflictLinksRows,
    policyRows
  ] = await Promise.all([
    getSurveySection("survey_response_bio", { surveyResponseId: response.id }),
    getSurveySection("survey_response_geography", { surveyResponseId: response.id }),
    getSurveySection("survey_response_socioeconomic", { surveyResponseId: response.id }),
    getSurveySection("survey_response_climate", { surveyResponseId: response.id }),
    getSurveySection("survey_response_hazards", { surveyResponseId: response.id }),
    getSurveySection("survey_response_hazards_harzards", { surveyResponseId: response.id }),
    getSurveySection("survey_response_agriculture", { surveyResponseId: response.id }),
    getSurveySection("survey_response_agriculture_crops", { surveyResponseId: response.id }),
    getSurveySection("survey_response_agriculture_harzards", { surveyResponseId: response.id }),
    getSurveySection("survey_response_migration", { surveyResponseId: response.id }),
    getSurveySection("survey_response_conflict", { surveyResponseId: response.id }),
    getSurveySection("survey_response_conflict_conflicts", { surveyResponseId: response.id }),
    getSurveySection("survey_response_policy", { surveyResponseId: response.id })
  ]);

  const bio = bioRows[0];
  const geography = geographyRows[0];
  const socioeconomic = socioeconomicRows[0];
  const climate = climateRows[0];
  const hazards = hazardsRows[0];
  const agriculture = agricultureRows[0];
  const migration = migrationRows[0];
  const conflict = conflictRows[0];
  const policy = policyRows[0];

  const sections = [
    {
      key: "bio",
      title: "Bio",
      fields: [
        { label: "Name", value: combineName(bio) },
        { label: "Date of birth", value: formatValue(bio?.date_of_birth) },
        { label: "Gender", value: formatValue(bio?.gender_id) },
        { label: "Disability", value: formatValue(bio?.disability) },
        { label: "Form of disability", value: formatValue(bio?.disability_type_id) },
        { label: "Phone number", value: formatValue(bio?.phone_number) },
        { label: "Languages", value: formatValue(bio?.language_id) },
        { label: "Portrait", value: formatValue(bio?.portrait_photo_url) },
        { label: "Id Type", value: formatValue(bio?.id_type_id) },
        { label: "Id Number", value: formatValue(bio?.id_number) },
        { label: "Id Image", value: formatValue(bio?.id_photo_url) }
      ]
    },
    {
      key: "geography",
      title: "Geography",
      fields: [
        { label: "Migrant status", value: formatValue(geography?.migrant_status_id) },
        { label: "Country of Origin", value: formatValue(geography?.country_id) },
        { label: "Point of Entry", value: formatValue(geography?.point_of_entry) },
        { label: "Address", value: formatValue(geography?.address) },
        { label: "Latitude", value: formatValue(geography?.latitude) },
        { label: "Longitude", value: formatValue(geography?.longitude) }
      ]
    },
    {
      key: "socioeconomic",
      title: "Socioeconomic",
      fields: [
        { label: "Household size", value: formatValue(socioeconomic?.household_size) },
        { label: "Religion", value: formatValue(socioeconomic?.religion_id) },
        { label: "Education Level", value: formatValue(socioeconomic?.education_level_id) },
        { label: "Occupation", value: formatValue(socioeconomic?.occupation) },
        { label: "Income", value: formatValue(socioeconomic?.income) },
        { label: "Skills", value: formatValue(socioeconomic?.skills) },
        { label: "Access to smart device", value: formatValue(socioeconomic?.access_to_smart_device) }
      ]
    },
    {
      key: "climate",
      title: "Climate",
      fields: [
        { label: "Know of Climate Change", value: formatValue(climate?.climate_knowledge) },
        { label: "Expand on climate change knowledge", value: formatValue(climate?.knowledge_text) },
        { label: "Knowledge audio", value: formatValue(climate?.knowledge_audio_url) },
        { label: "Experienced weather pattern changes", value: formatValue(climate?.weather_experience) },
        { label: "Expand on weather pattern changes", value: formatValue(climate?.weather_description) },
        { label: "Weather audio", value: formatValue(climate?.weather_audio) }
      ]
    },
    {
      key: "hazards",
      title: "Hazards",
      fields: [
        { label: "Frequency per year", value: formatValue(hazards?.frequency_per_year) },
        { label: "Livelihood impact", value: formatValue(hazards?.livelihood_impact) },
        {
          label: "Hazard links",
          value: hazardLinksRows.length
            ? hazardLinksRows.map((row) => `${formatValue(row.hazard_type_id)} / ${formatValue(row.country)}`).join("; ")
            : "-"
        }
      ]
    },
    {
      key: "agriculture",
      title: "Agriculture",
      fields: [
        { label: "Participates", value: formatValue(agriculture?.participates) },
        { label: "Climate hazard impact", value: formatValue(agriculture?.climate_hazard_impact) },
        { label: "Impact percentage", value: formatValue(agriculture?.impact_percentage) },
        {
          label: "Crop links",
          value: agricultureCropsRows.length
            ? agricultureCropsRows.map((row) => `${formatValue(row.crop_type_id)} / ${formatValue(row.country)}`).join("; ")
            : "-"
        },
        {
          label: "Hazard links",
          value: agricultureHazardsRows.length
            ? agricultureHazardsRows.map((row) => `${formatValue(row.hazard_type_id)} / ${formatValue(row.country)}`).join("; ")
            : "-"
        }
      ]
    },
    {
      key: "migration",
      title: "Migration",
      fields: [
        { label: "Migration reason", value: formatValue(migration?.migration_reason) },
        { label: "Future migration", value: formatValue(migration?.future_migration) },
        { label: "Migration type likelihood", value: formatValue(migration?.migration_type_likelihood) }
      ]
    },
    {
      key: "conflict",
      title: "Conflict",
      fields: [
        { label: "Climate conflict exposure", value: formatValue(conflict?.climate_conflict_exposure) },
        { label: "Conflict type", value: formatValue(conflict?.conflict_type) },
        { label: "Gender based violence", value: formatValue(conflict?.gender_based_violence) },
        { label: "Community resilience", value: formatValue(conflict?.community_resilience) },
        {
          label: "Conflict links",
          value: conflictLinksRows.length
            ? conflictLinksRows.map((row) => formatValue(row.conflict_type_id)).join("; ")
            : "-"
        }
      ]
    },
    {
      key: "policy",
      title: "Policy",
      fields: [
        { label: "Government response rating", value: formatValue(policy?.government_response_rating) },
        { label: "Policy awareness", value: formatValue(policy?.policy_awareness) },
        { label: "Participated in discussions", value: formatValue(policy?.participated_in_discussions) },
        { label: "Discussion methods", value: formatValue(policy?.discussion_methods) }
      ]
    }
  ];

  const parsedSection = Number.parseInt(query.section ?? "0", 10);
  const activeSectionIndex = Number.isNaN(parsedSection)
    ? 0
    : Math.min(Math.max(parsedSection, 0), sections.length - 1);
  const activeSection = sections[activeSectionIndex];
  const responsePath = `/surveys/${encodeURIComponent(decodedSurveyId)}/responses/${encodeURIComponent(response.id)}`;
  const navButtonClass =
    "inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition";
  const prevHref = `${responsePath}?section=${activeSectionIndex - 1}`;
  const nextHref = `${responsePath}?section=${activeSectionIndex + 1}`;

  return (
    <AppShell
      title="Response details"
      actions={
        <Link href={`/surveys/${encodeURIComponent(decodedSurveyId)}`}>
          <Button variant="outline">Back to responses</Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xl font-semibold text-slate-900">{response.participant_name ?? response.id}</div>
              <div className="mt-1 text-sm text-slate-500">Survey: {parentSurvey.name}</div>
              <div className="mt-1 text-sm text-slate-500">Agent {response.agent_name ?? response.agent_id ?? "-"}</div>
              <div className="mt-1 text-sm text-slate-500">Status {response.isdraft ? "Draft" : "Submitted"}</div>
              <div className="mt-1 text-sm text-slate-500">Started at {formatValue(response.started_at)}</div>
              <div className="mt-1 text-sm text-slate-500">Completed at {formatValue(response.completed_at)}</div>
            </div>
          </div>
        </Card>

        <Card>
          <SectionHeading
            title={`Section ${activeSectionIndex + 1} of ${sections.length}`}
            subtitle={activeSection.title}
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {activeSection.fields.map((field) => (
              <div key={`${activeSection.key}-${field.label}`} className="border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{field.label}</div>
                <div className="mt-2 whitespace-pre-wrap text-sm text-slate-900">{field.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            {activeSectionIndex > 0 ? (
              <Link href={prevHref} className={`${navButtonClass} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}>
                Previous
              </Link>
            ) : (
              <span className={`${navButtonClass} cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400`}>
                Previous
              </span>
            )}
            <div className="text-sm text-slate-500">
              Page {activeSectionIndex + 1} of {sections.length}
            </div>
            {activeSectionIndex < sections.length - 1 ? (
              <Link href={nextHref} className={`${navButtonClass} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}>
                Next
              </Link>
            ) : (
              <span className={`${navButtonClass} cursor-not-allowed bg-slate-100 text-slate-400`}>
                Next
              </span>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
