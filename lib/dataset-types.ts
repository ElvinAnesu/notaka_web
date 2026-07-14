export type DatasetFieldValueType = "boolean" | "lookup";

export type DatasetScope = {
  surveyId?: string;
  dateFrom?: string;
  dateTo?: string;
  submittedOnly: boolean;
};

export type DatasetFilter = {
  fieldId: string;
  value: string;
};

export type DatasetColumn = {
  key: string;
  label: string;
};

export type DatasetRow = Record<string, string | number | boolean | null>;

export type DatasetPreviewResult = {
  totalCount: number;
  previewRows: DatasetRow[];
  columns: DatasetColumn[];
};

export type DatasetExportResult = {
  totalCount: number;
  rows: DatasetRow[];
  columns: DatasetColumn[];
};

export type DatasetSurveyOption = {
  id: string;
  name: string;
};

export type DatasetLookupOption = {
  id: string;
  name: string;
};
