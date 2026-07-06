export type Role = "admin" | "analyst" | "field-agent";
export type SurveyStatus = "draft" | "submitted";
export type SyncStatus = "pending" | "syncing" | "synced" | "failed";

export type DashboardCard = {
  label: string;
  value: string;
  delta: string;
};

export type ChartPoint = {
  label: string;
  value: number;
};

export type SurveySectionField = {
  label: string;
  value: string;
};

export type SurveySectionDetail = {
  key: string;
  title: string;
  fields: SurveySectionField[];
};

export type SurveyRow = {
  uuid: string;
  surveyCode: string;
  name: string;
  gender: string;
  age: number;
  nationality: string;
  agent: string;
  submittedAt: string;
  status: SurveyStatus;
  region: string;
};

export type SurveyDetail = {
  uuid: string;
  surveyCode: string;
  title: string;
  status: SurveyStatus;
  submittedAt: string;
  agent: string;
  sections: SurveySectionDetail[];
};

export type AgentRow = {
  uuid: string;
  id: string;
  name: string;
  email: string;
  submittedSurveys: number;
  status: "active" | "suspended";
};

export type LookupField = {
  uuid: string;
  field: string;
  description: string;
};

export type LookupValue = {
  uuid: string;
  id: string;
  value: string;
  active: boolean;
};

export type NotificationRow = {
  uuid: string;
  id: string;
  message: string;
  createdAt: string;
  unread: boolean;
};

export type UserRow = {
  uuid: string;
  id: string;
  fullName: string;
  email: string;
  role: Exclude<Role, "field-agent">;
  status: "active" | "suspended";
};
