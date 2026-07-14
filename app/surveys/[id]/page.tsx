"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell, Button, Card, ConfirmDialog, DataTable, Pagination, SectionHeading, TableFrame } from "@/components/ui";
import {
  deleteSurveyResponse,
  getParentSurvey,
  getSurveyResponses,
  type ParentSurveyRow,
  type SurveyResponseRow
} from "@/lib/server-actions/survey-actions";
import { formatDate } from "@/lib/utility-functions";

const pageSize = 10;

export default function SurveyResponsesPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const surveyId = decodeURIComponent(params.id);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [parentSurvey, setParentSurvey] = useState<ParentSurveyRow | null>(null);
  const [responses, setResponses] = useState<SurveyResponseRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[]>([]);

  useEffect(() => {
    let isCurrent = true;

    async function loadResponses() {
      setIsLoading(true);
      setError("");

      try {
        const [parentResult, responseResult] = await Promise.all([
          getParentSurvey(surveyId),
          getSurveyResponses({
            parentSurveyId: surveyId,
            search,
            page,
            pageSize
          })
        ]);

        if (!isCurrent) {
          return;
        }

        if (!parentResult) {
          setParentSurvey(null);
          setResponses([]);
          setTotalCount(0);
          setError("Survey not found.");
          return;
        }

        setParentSurvey(parentResult);
        setResponses(responseResult.responses);
        setTotalCount(responseResult.totalCount);
      } catch (loadError) {
        if (!isCurrent) {
          return;
        }

        setParentSurvey(null);
        setResponses([]);
        setTotalCount(0);
        setError(loadError instanceof Error ? loadError.message : "Unable to load survey responses.");
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    void loadResponses();

    return () => {
      isCurrent = false;
    };
  }, [surveyId, search, page, refreshIndex]);

  function openDeleteDialog(ids: string[]) {
    setDeleteTargetIds(ids);
    setDeleteDialogOpen(true);
  }

  async function handleDeleteResponse() {
    if (deleteTargetIds.length === 0) {
      return;
    }

    try {
      for (const id of deleteTargetIds) {
        await deleteSurveyResponse(id);
      }
      setRefreshIndex((current) => current + 1);
    } finally {
      setDeleteDialogOpen(false);
      setDeleteTargetIds([]);
    }
  }

  const columns = [
    {
      header: "Participant",
      render: (row: SurveyResponseRow) => (
        <div className="font-medium text-slate-900">{row.participant_name ?? "-"}</div>
      )
    },
    {
      header: "Gender",
      render: (row: SurveyResponseRow) => <div>{row.participant_gender ?? "-"}</div>
    },
    {
      header: "Age",
      render: (row: SurveyResponseRow) => <div>{row.participant_age ?? "-"}</div>
    },
    {
      header: "Agent",
      render: (row: SurveyResponseRow) => <div>{row.agent_name ?? row.agent_id ?? "-"}</div>
    },
    {
      header: "Submitted at",
      render: (row: SurveyResponseRow) => <div>{row.created_at ? formatDate(row.created_at) : "-"}</div>
    }
  ];

  return (
    <AppShell
      title={parentSurvey?.name ?? "Survey responses"}
      actions={
        <Link href="/surveys">
          <Button variant="outline">Back to surveys</Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {parentSurvey ? (
          <Card>
            <SectionHeading
              title={parentSurvey.name}
              subtitle={parentSurvey.description ?? "No description provided."}
            />
            <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
              <div>Location: {parentSurvey.location}</div>
              <div>Created by: {parentSurvey.creator_name ?? parentSurvey.created_by}</div>
              <div>Created at: {parentSurvey.created_at ? formatDate(parentSurvey.created_at) : "-"}</div>
            </div>
          </Card>
        ) : null}

        <Card>
          <div className="flex items-start justify-between gap-4">
            <SectionHeading title="Response list" subtitle="Individual survey responses under this survey." />
            <Button variant="outline" onClick={() => setRefreshIndex((current) => current + 1)}>
              Refresh
            </Button>
          </div>
          <TableFrame
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          >
            {error ? <div className="text-sm text-rose-600">{error}</div> : null}
            {!error && isLoading ? <div className="text-sm text-slate-500">Loading responses...</div> : null}
            {!error && !isLoading ? (
              <DataTable
                rows={responses}
                columns={columns}
                getRowKey={(row) => row.id}
                getBulkActions={(selectedRows) => [
                  {
                    label: `Delete ${selectedRows.length} selected`,
                    tone: "danger",
                    onSelect: () => {
                      openDeleteDialog(selectedRows.map((row) => row.id));
                    }
                  }
                ]}
                getRowActions={(row) => [
                  {
                    label: "View",
                    onSelect: () =>
                      router.push(`/surveys/${encodeURIComponent(surveyId)}/responses/${encodeURIComponent(row.id)}`)
                  },
                  {
                    label: "Delete",
                    tone: "danger",
                    onSelect: () => {
                      openDeleteDialog([row.id]);
                    }
                  }
                ]}
              />
            ) : null}
            <div className="pt-4">
              <Pagination page={page} totalPages={Math.max(Math.ceil(totalCount / pageSize), 1)} onPageChange={setPage} />
            </div>
          </TableFrame>
        </Card>
      </div>
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) {
            setDeleteTargetIds([]);
          }
        }}
        title="Delete response"
        description="This action will permanently remove the selected survey response record(s)."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          void handleDeleteResponse();
        }}
      />
    </AppShell>
  );
}
