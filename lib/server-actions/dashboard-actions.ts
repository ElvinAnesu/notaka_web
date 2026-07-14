"use server";

import { supabaseServer } from "@/lib/supabase-server";
import { calculateAge } from "@/lib/utility-functions";
import type { ChartPoint, DashboardCard } from "@/lib/types";

type SurveyOverviewRow = {
  created_at: string | null;
  completed_at: string | null;
  isdraft: boolean | null;
  sync_status: string | null;
};

type SurveyBioMetricsRow = {
  date_of_birth: string | null;
  gender:
    | Array<{
        name: string | null;
      }>
    | {
        name: string | null;
      }
    | null;
};

type AgeDistributionSeries = Array<{
  label: string;
  color: string;
  values: number[];
}>;

export type AgeDistributionResult = {
  categories: string[];
  series: AgeDistributionSeries;
};

const ageBands = ["16-20", "21-25", "26-30", "31-35", "36-40", "41-45", "46-50", "51-55", "56-60"] as const;

function getAgeBand(age: number) {
  if (age <= 20) return "16-20";
  if (age <= 25) return "21-25";
  if (age <= 30) return "26-30";
  if (age <= 35) return "31-35";
  if (age <= 40) return "36-40";
  if (age <= 45) return "41-45";
  if (age <= 50) return "46-50";
  if (age <= 55) return "51-55";
  return "56-60";
}

function resolveGenderName(
  gender: SurveyBioMetricsRow["gender"]
): string | null {
  if (!gender) {
    return null;
  }

  if (Array.isArray(gender)) {
    return gender[0]?.name ?? null;
  }

  return gender.name ?? null;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekdayLabel(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

async function fetchSurveyOverviewRows() {
  const { data, error } = await supabaseServer
    .from("survey_responses")
    .select("created_at, completed_at, isdraft, sync_status");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as SurveyOverviewRow[];
}

async function fetchSurveyBioRows() {
  const { data, error } = await supabaseServer
    .from("survey_response_bio")
    .select("date_of_birth, gender:genders(name)");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as SurveyBioMetricsRow[];
}

export async function getDashboardCards(): Promise<DashboardCard[]> {
  const [
    { error: parentSurveysError, count: parentSurveysCount },
    { data: overviewData, error: overviewError, count: responsesCount },
    { data: profileData, error: profileError, count: agentsCount }
  ] = await Promise.all([
    supabaseServer.from("surveys").select("id", { count: "exact", head: true }),
    supabaseServer
      .from("survey_responses")
      .select("created_at, completed_at, isdraft, sync_status", { count: "exact" }),
    supabaseServer.from("profile").select("id", { count: "exact" }).eq("role", "agent")
  ]);

  if (parentSurveysError) {
    throw new Error(parentSurveysError.message);
  }

  if (overviewError) {
    throw new Error(overviewError.message);
  }

  if (profileError) {
    throw new Error(profileError.message);
  }

  const surveyRows = (overviewData ?? []) as SurveyOverviewRow[];
  const totalParentSurveys = parentSurveysCount ?? 0;
  const totalResponses = responsesCount ?? surveyRows.length;
  const submittedResponses = surveyRows.filter((row) => row.isdraft === false).length;
  const completedResponses = surveyRows.filter((row) => Boolean(row.completed_at)).length;
  const draftResponses = surveyRows.filter((row) => row.isdraft === true).length;
  const activeEnumerations = surveyRows.filter((row) => {
    const status = row.sync_status ?? "";
    return row.isdraft === true || status === "pending" || status === "syncing";
  }).length;
  const completionRate =
    totalResponses > 0 ? Math.round((completedResponses / totalResponses) * 100) : 0;

  return [
    {
      label: "Total surveys created",
      value: String(totalParentSurveys),
      delta: `${submittedResponses} responses submitted`
    },
    {
      label: "Total agents",
      value: String(agentsCount ?? profileData?.length ?? 0),
      delta: `${activeEnumerations} active enumerations`
    },
    {
      label: "Response rate",
      value: `${completionRate}%`,
      delta: `${draftResponses} drafts`
    },
    {
      label: "Active enumerations",
      value: String(activeEnumerations),
      delta: "Current surveys in progress"
    }
  ];
}

export async function getCompletionTrend(): Promise<ChartPoint[]> {
  const surveyRows = await fetchSurveyOverviewRows();

  const dayBuckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    return {
      label: getWeekdayLabel(date),
      key: getDateKey(date)
    };
  });

  const countsByDate = new Map<string, number>();

  for (const row of surveyRows) {
    if (!row.completed_at) {
      continue;
    }

    const completedDate = new Date(row.completed_at);

    if (Number.isNaN(completedDate.getTime())) {
      continue;
    }

    const key = getDateKey(completedDate);
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + 1);
  }

  return dayBuckets.map((bucket) => ({
    label: bucket.label,
    value: countsByDate.get(bucket.key) ?? 0
  }));
}

export async function getGenderSplit(): Promise<ChartPoint[]> {
  const bioRows = await fetchSurveyBioRows();

  const counts = bioRows.reduce(
    (accumulator, row) => {
      const genderName = resolveGenderName(row.gender)?.toLowerCase() ?? "";

      if (genderName === "male") {
        accumulator.male += 1;
      } else if (genderName === "female") {
        accumulator.female += 1;
      }

      return accumulator;
    },
    { male: 0, female: 0 }
  );

  return [
    { label: "Male", value: counts.male },
    { label: "Female", value: counts.female }
  ];
}

export async function getAgeDistribution(): Promise<AgeDistributionResult> {
  const bioRows = await fetchSurveyBioRows();

  const bandCounts = {
    Male: ageBands.map(() => 0),
    Female: ageBands.map(() => 0)
  };

  for (const row of bioRows) {
    if (!row.date_of_birth) {
      continue;
    }

    const age = calculateAge(row.date_of_birth);

    if (age === null) {
      continue;
    }

    const band = getAgeBand(age);
    const bandIndex = ageBands.indexOf(band as (typeof ageBands)[number]);

    if (bandIndex === -1) {
      continue;
    }

    const genderName = resolveGenderName(row.gender)?.toLowerCase() ?? "";

    if (genderName === "male") {
      bandCounts.Male[bandIndex] += 1;
    } else if (genderName === "female") {
      bandCounts.Female[bandIndex] += 1;
    }
  }

  return {
    categories: [...ageBands],
    series: [
      {
        label: "Female",
        color: "#D1F43b",
        values: bandCounts.Female
      },
      {
        label: "Male",
        color: "#0D2131",
        values: bandCounts.Male
      }
    ]
  };
}
