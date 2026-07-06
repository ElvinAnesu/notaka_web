"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AppShell,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Input,
  Pagination,
  SectionHeading,
  TableFrame,
  Toast
} from "@/components/ui";
import {
  createLookUp,
  deleteLookUp,
  fetchLookUps,
  type LookupRow,
  updateLookUp
} from "@/lib/server-actions/lookup-actions";
import { lookupTableNames, type LookupTableName } from "@/lib/lookup-config";

const pageSize = 10;

function formatLookupLabel(tableName: LookupTableName) {
  return tableName
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

type LookupDetailsPageProps = {
  params: Promise<{
    field: string;
  }>;
};

export default function LookupDetailsPage({ params }: LookupDetailsPageProps) {
  const router = useRouter();
  const { field } = use(params);
  const tableName = decodeURIComponent(field) as LookupTableName;
  const isValidTable = lookupTableNames.includes(tableName);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<LookupRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [newValue, setNewValue] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editTarget, setEditTarget] = useState<LookupRow | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmAction, setConfirmAction] = useState<null | {
    ids: string[];
    count: number;
  }>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastTone, setToastTone] = useState<"success" | "error">("success");

  useEffect(() => {
    if (!isValidTable) {
      return;
    }

    let isCurrent = true;

    async function loadLookUps() {
      setIsLoading(true);
      setError("");

      try {
        const result = await fetchLookUps({
          tableName,
          search,
          page,
          pageSize
        });

        if (!isCurrent) {
          return;
        }

        setRows(result.rows);
        setTotalCount(result.totalCount);
      } catch (loadError) {
        if (!isCurrent) {
          return;
        }

        setRows([]);
        setTotalCount(0);
        setError(loadError instanceof Error ? loadError.message : "Unable to load lookup values.");
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    void loadLookUps();

    return () => {
      isCurrent = false;
    };
  }, [isValidTable, tableName, search, page, refreshIndex]);

  if (!isValidTable) {
    return (
      <AppShell title="Lookup details" subtitle="The selected lookup table could not be found.">
        <Card>
          <div className="text-sm text-slate-600">Unknown lookup table.</div>
        </Card>
      </AppShell>
    );
  }

  function showToast(message: string, tone: "success" | "error" = "success") {
    setToastMessage(message);
    setToastTone(tone);
    setToastOpen(true);
  }

  function closeCreatePanel() {
    setShowCreate(false);
    setNewValue("");
    setCreateError("");
  }

  function openCreateDialog() {
    setShowCreate(true);
    setNewValue("");
    setCreateError("");
  }

  function openEditDialog(item: LookupRow) {
    setEditTarget(item);
    setEditValue(item.name);
    setEditError("");
  }

  function closeEditDialog() {
    setEditTarget(null);
    setEditValue("");
    setEditError("");
  }

  function openDeleteConfirm(ids: string[]) {
    setConfirmAction({ ids, count: ids.length });
  }

  function closeDeleteConfirm() {
    setConfirmAction(null);
  }

  async function handleCreateLookUp() {
    if (isCreating) {
      return;
    }

    const normalizedValue = newValue.trim();

    if (!normalizedValue) {
      setCreateError("Lookup value is required.");
      return;
    }

    setCreateError("");
    setIsCreating(true);

    try {
      await createLookUp({
        tableName,
        name: normalizedValue
      });
      showToast(`${formatLookupLabel(tableName)} value created successfully.`);
      setRefreshIndex((current) => current + 1);
      closeCreatePanel();
    } catch (createError) {
      const message = createError instanceof Error ? createError.message : "Unable to create lookup value.";
      setCreateError(message);
      showToast(message, "error");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleUpdateLookUp() {
    if (isUpdating) {
      return;
    }

    if (!editTarget) {
      setEditError("No lookup value selected.");
      return;
    }

    const normalizedValue = editValue.trim();

    if (!normalizedValue) {
      setEditError("Lookup value is required.");
      return;
    }

    setEditError("");
    setIsUpdating(true);

    try {
      await updateLookUp({
        tableName,
        id: editTarget.id,
        name: normalizedValue
      });
      showToast(`${formatLookupLabel(tableName)} value updated successfully.`);
      setRefreshIndex((current) => current + 1);
      closeEditDialog();
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Unable to update lookup value.";
      setEditError(message);
      showToast(message, "error");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteLookUp() {
    if (!confirmAction) {
      return;
    }

    try {
      for (const id of confirmAction.ids) {
        await deleteLookUp({
          tableName,
          id
        });
      }

      showToast(
        confirmAction.count === 1
          ? `${formatLookupLabel(tableName)} value deleted successfully.`
          : `${confirmAction.count} ${formatLookupLabel(tableName).toLowerCase()} values deleted successfully.`
      );
      setRefreshIndex((current) => current + 1);
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : "Unable to delete lookup value.";
      showToast(message, "error");
    }
  }

  const columns = [
    { header: "Value", render: (item: LookupRow) => item.name }
  ];

  return (
    <AppShell
      title={formatLookupLabel(tableName)}
      subtitle={`Manage ${formatLookupLabel(tableName).toLowerCase()} values.`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => router.push("/lookups")}>
            Back
          </Button>
          <Button onClick={openCreateDialog}>Add new</Button>
        </div>
      }
    >
      <Toast open={toastOpen} message={toastMessage} tone={toastTone} onClose={() => setToastOpen(false)} />
      <div className="space-y-6">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <SectionHeading title="Lookup values" subtitle="Searchable and paginated at a page size of 10." />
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
            {error ? <EmptyState title="Unable to load lookup values" description={error} /> : null}
            {!error && isLoading ? <div className="text-sm text-slate-500">Loading lookup values...</div> : null}
            {!error && !isLoading ? (
              <>
                <DataTable
                  rows={rows}
                  columns={columns}
                  getRowKey={(item) => item.id}
                  getBulkActions={(selectedRows) => [
                    {
                      label: `Delete ${selectedRows.length} selected`,
                      tone: "danger",
                      onSelect: () => {
                        openDeleteConfirm(selectedRows.map((row) => row.id));
                      }
                    }
                  ]}
                  getRowActions={(item) => [
                    {
                      label: "Edit",
                      onSelect: () => {
                        openEditDialog(item);
                      }
                    },
                    {
                      label: "Delete",
                      tone: "danger",
                      onSelect: () => {
                        openDeleteConfirm([item.id]);
                      }
                    }
                  ]}
                />
                <div className="pt-4">
                  <Pagination page={page} totalPages={Math.max(Math.ceil(totalCount / pageSize), 1)} onPageChange={setPage} />
                </div>
              </>
            ) : null}
          </TableFrame>
        </Card>
      </div>

      {showCreate ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xl font-semibold text-slate-900">Add lookup value</div>
              </div>
              <button
                type="button"
                onClick={closeCreatePanel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Input
                value={newValue}
                onChange={setNewValue}
                placeholder={`New ${formatLookupLabel(tableName).toLowerCase()} value`}
              />
              {createError ? <div className="text-sm text-rose-600">{createError}</div> : null}
              <div className="flex items-center justify-end gap-2">
                <Button onClick={() => void handleCreateLookUp()}>{isCreating ? "Saving..." : "Save value"}</Button>
                <Button variant="outline" onClick={closeCreatePanel}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {editTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xl font-semibold text-slate-900">Edit lookup value</div>
              </div>
              <button
                type="button"
                onClick={closeEditDialog}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Input
                value={editValue}
                onChange={(value) => setEditValue(value)}
                placeholder={`Update ${formatLookupLabel(tableName).toLowerCase()} value`}
              />
              {editError ? <div className="text-sm text-rose-600">{editError}</div> : null}
              <div className="flex items-center justify-end gap-2">
                <Button onClick={() => void handleUpdateLookUp()}>{isUpdating ? "Updating..." : "Update value"}</Button>
                <Button variant="outline" onClick={closeEditDialog}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) closeDeleteConfirm();
        }}
        title={confirmAction?.count === 1 ? "Delete lookup value" : "Delete selected lookup values"}
        description="This action will remove the selected lookup value(s)."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          void handleDeleteLookUp();
        }}
      />
    </AppShell>
  );
}
