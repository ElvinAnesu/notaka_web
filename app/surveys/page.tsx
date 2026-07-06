"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, Button, Card, ConfirmDialog, DataTable, Pagination, Pill, SectionHeading, TableFrame } from "@/components/ui";
import { deleteSurvey, getAllSurveys, type SurveyRow } from "@/lib/server-actions/survey-actions";
import { formatDate } from "@/lib/utility-functions";

const pageSize = 10;

export default function SurveysPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [surveys, setSurveys] = useState<SurveyRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[]>([]);

  useEffect(() => {
    let isCurrent = true;

    async function loadSurveys() {
      setIsLoading(true);
      setError("");

      try {
        const result = await getAllSurveys({
          search,
          page,
          pageSize
        });

        if (!isCurrent) {
          return;
        }

        setSurveys(result.surveys);
        setTotalCount(result.totalCount);
      } catch (loadError) {
        if (!isCurrent) {
          return;
        }

        setSurveys([]);
        setTotalCount(0);
        setError(loadError instanceof Error ? loadError.message : "Unable to load surveys.");
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    void loadSurveys();

    return () => {
      isCurrent = false;
    };
  }, [search, page, refreshIndex]);

  function openDeleteDialog(ids: string[]) {
    setDeleteTargetIds(ids);
    setDeleteDialogOpen(true);
  }

  async function handleDeleteSurvey() {
    if (deleteTargetIds.length === 0) {
      return;
    }

    try {
      for (const id of deleteTargetIds) {
        await deleteSurvey(id);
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
      render: (row: SurveyRow) => <div className="font-medium text-slate-900">{row.participant_name ?? "-"}</div>
    },
    {
      header: "Gender",
      render: (row: SurveyRow) => <div>{row.participant_gender ?? "-"}</div>
    },
    {
      header: "Age",
      render: (row: SurveyRow) => <div>{row.participant_age ?? "-"}</div>
    },
    {
      header: "Agent",
      render: (row: SurveyRow) => <div>{row.agent_name ?? row.agent_id ?? "-"}</div>
    },
    {
      header: "Submitted at",
      render: (row: SurveyRow) => <div>{row.created_at ? formatDate(row.created_at) : "-"}</div>
    }
  ];

  return (
    <AppShell
      title="Surveys"
      subtitle="Searchable and paginated survey records from Supabase."
    >
      <div className="space-y-6">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <SectionHeading title="Survey list" subtitle="Default page size is 10, matching the documented rule." />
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
            {!error && isLoading ? <div className="text-sm text-slate-500">Loading surveys...</div> : null}
            {!error && !isLoading ? (
              <DataTable
                rows={surveys}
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
                    onSelect: () => router.push(`/surveys/${encodeURIComponent(row.id)}`)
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
        title="Delete survey"
        description="This action will permanently remove the selected survey record(s)."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          void handleDeleteSurvey();
        }}
      />
    </AppShell>
  );
}
