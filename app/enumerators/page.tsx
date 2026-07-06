"use client";

import { useEffect, useState } from "react";
import {
  AppShell,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Input,
  Pagination,
  Pill,
  SectionHeading,
  Select,
  TableFrame,
  Toast
} from "@/components/ui";
import {
  activateUser,
  changePassword,
  createUser,
  deleteUser,
  fetchUsers,
  suspendUser,
  updateUser,
  type FetchUsersResult,
  type ProfileUserRecord
} from "@/lib/server-actions/user-actions";

const pageSize = 10;

type EnumeratorRow = {
  uuid: string;
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
};

function toEnumeratorRow(user: ProfileUserRecord): EnumeratorRow {
  return {
    uuid: user.id,
    id: user.id,
    fullName: user.full_name,
    email: user.email ?? "",
    role: user.role ?? "",
    status: user.status ?? ""
  };
}

export default function EnumeratorsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<EnumeratorRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<EnumeratorRow | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<EnumeratorRow | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [resetError, setResetError] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [confirmAction, setConfirmAction] = useState<null | {
    type: "suspend" | "activate" | "delete";
    scope: "single" | "bulk";
    userIds: string[];
    count: number;
  }>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastTone, setToastTone] = useState<"success" | "error">("success");
  const [form, setForm] = useState({ fullName: "", email: "", role: "agent", password: "" });
  const [resetForm, setResetForm] = useState({ password: "", confirmPassword: "" });

  useEffect(() => {
    let isCurrent = true;

    async function loadEnumerators() {
      setIsLoading(true);
      setError("");

      try {
        const result: FetchUsersResult = await fetchUsers({
          search,
          page,
          pageSize,
          role: "agent",
          roleMode: "eq"
        });

        if (!isCurrent) {
          return;
        }

        setRows(result.users.map(toEnumeratorRow));
        setTotalCount(result.totalCount);
      } catch (loadError) {
        if (!isCurrent) {
          return;
        }

        setRows([]);
        setTotalCount(0);
        setError(loadError instanceof Error ? loadError.message : "Unable to load agents.");
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    void loadEnumerators();

    return () => {
      isCurrent = false;
    };
  }, [search, page, refreshIndex]);

  const columns = [
    {
      header: "Name",
      render: (agent: EnumeratorRow) => <div className="font-medium text-slate-900">{agent.fullName}</div>
    },
    { header: "Email", render: (agent: EnumeratorRow) => agent.email },
    { header: "Role", render: (agent: EnumeratorRow) => agent.role },
    {
      header: "Status",
      render: (agent: EnumeratorRow) => <Pill tone={agent.status === "active" ? "success" : "warning"}>{agent.status}</Pill>
    }
  ];

  function showToast(message: string, tone: "success" | "error" = "success") {
    setToastMessage(message);
    setToastTone(tone);
    setToastOpen(true);
  }

  function openCreateDialog() {
    setDialogMode("create");
    setEditTarget(null);
    setShowPassword(false);
    setShowResetPassword(false);
    setShowResetConfirmPassword(false);
    setCreateError("");
    setForm({ fullName: "", email: "", role: "agent", password: "" });
  }

  function openEditDialog(agent: EnumeratorRow) {
    setDialogMode("edit");
    setEditTarget(agent);
    setShowPassword(false);
    setShowResetPassword(false);
    setShowResetConfirmPassword(false);
    setUpdateError("");
    setForm({ fullName: agent.fullName, email: agent.email, role: agent.role, password: "" });
  }

  function openResetDialog(agent: EnumeratorRow) {
    setResetDialogOpen(true);
    setResetTarget(agent);
    setShowResetPassword(false);
    setShowResetConfirmPassword(false);
    setResetError("");
    setResetForm({ password: "", confirmPassword: "" });
  }

  function closeDialog() {
    setDialogMode(null);
    setEditTarget(null);
    setShowPassword(false);
    setShowResetPassword(false);
    setShowResetConfirmPassword(false);
    setCreateError("");
    setUpdateError("");
  }

  function closeResetDialog() {
    setResetDialogOpen(false);
    setResetTarget(null);
    setShowResetPassword(false);
    setShowResetConfirmPassword(false);
    setResetError("");
    setResetForm({ password: "", confirmPassword: "" });
  }

  function openConfirmDialog(type: "suspend" | "activate" | "delete", scope: "single" | "bulk", userIds: string[]) {
    setConfirmAction({ type, scope, userIds, count: userIds.length });
  }

  function closeConfirmDialog() {
    setConfirmAction(null);
  }

  async function handleCreateUser() {
    if (isCreating) {
      return;
    }

    setCreateError("");
    setIsCreating(true);

    try {
      await createUser({
        fullName: form.fullName,
        email: form.email,
        role: "agent",
        password: form.password
      });
      showToast("Agent created successfully.");
      setRefreshIndex((current) => current + 1);
      closeDialog();
    } catch (createUserError) {
      const message = createUserError instanceof Error ? createUserError.message : "Unable to create agent.";
      setCreateError(message);
      showToast(message, "error");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleUpdateUser() {
    if (isUpdating) {
      return;
    }

    if (!editTarget) {
      setUpdateError("No user selected.");
      return;
    }

    setUpdateError("");
    setIsUpdating(true);

    try {
      await updateUser({
        userId: editTarget.id,
        fullName: form.fullName,
        role: form.role
      });
      showToast("Agent updated successfully.");
      setRefreshIndex((current) => current + 1);
      closeDialog();
    } catch (updateUserError) {
      const message = updateUserError instanceof Error ? updateUserError.message : "Unable to update agent.";
      setUpdateError(message);
      showToast(message, "error");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleChangePassword() {
    if (isResetting) {
      return;
    }

    if (!resetTarget) {
      setResetError("No user selected.");
      return;
    }

    if (!resetForm.password) {
      setResetError("Password is required.");
      return;
    }

    if (resetForm.password !== resetForm.confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    setResetError("");
    setIsResetting(true);

    try {
      await changePassword({
        userId: resetTarget.id,
        password: resetForm.password
      });
      showToast("Password updated successfully.");
      closeResetDialog();
    } catch (changePasswordError) {
      const message = changePasswordError instanceof Error ? changePasswordError.message : "Unable to update password.";
      setResetError(message);
      showToast(message, "error");
    } finally {
      setIsResetting(false);
    }
  }

  async function handleConfirmAction() {
    if (!confirmAction) {
      return;
    }

    try {
      if (confirmAction.type === "suspend") {
        await suspendUser(confirmAction.userIds);
        showToast(
          confirmAction.count === 1 ? "Agent suspended successfully." : `${confirmAction.count} agents suspended successfully.`
        );
      } else if (confirmAction.type === "activate") {
        await activateUser(confirmAction.userIds);
        showToast(
          confirmAction.count === 1 ? "Agent activated successfully." : `${confirmAction.count} agents activated successfully.`
        );
      } else if (confirmAction.type === "delete") {
        await deleteUser(confirmAction.userIds);
        showToast(
          confirmAction.count === 1 ? "Agent deleted successfully." : `${confirmAction.count} agents deleted successfully.`
        );
      }

      setRefreshIndex((current) => current + 1);
    } catch (statusActionError) {
      showToast(
        statusActionError instanceof Error ? statusActionError.message : "Unable to complete the agent action.",
        "error"
      );
    }
  }

  return (
    <AppShell
      title="Enumerators"
      subtitle="Agents loaded from the profile table."
      actions={<Button onClick={openCreateDialog}>Create agent</Button>}
    >
      <Toast open={toastOpen} message={toastMessage} tone={toastTone} onClose={() => setToastOpen(false)} />
      <div className="space-y-6">
        {dialogMode ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8">
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xl font-semibold text-slate-900">
                    {dialogMode === "create" ? "Create agent" : "Edit agent"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDialog}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                  aria-label="Close dialog"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <Input
                  value={form.fullName}
                  onChange={(value) => setForm((current) => ({ ...current, fullName: value }))}
                  placeholder="Full name"
                />
                <Input
                  value={form.email}
                  onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                  placeholder="Email"
                />
                {dialogMode === "edit" ? (
                  <Select
                    value={form.role}
                    onChange={(value) => setForm((current) => ({ ...current, role: value }))}
                    options={[
                      { label: "Admin", value: "admin" },
                      { label: "Analyst", value: "analyst" }
                    ]}
                  />
                ) : null}
                {dialogMode === "create" ? (
                  <div className="relative">
                    <Input
                      value={form.password}
                      onChange={(value) => setForm((current) => ({ ...current, password: value }))}
                      placeholder="Password"
                      type={showPassword ? "text" : "password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 102.8 2.8" />
                          <path d="M9.9 5.1A10.8 10.8 0 0112 4.8c5.5 0 9.7 4.2 10.7 7.2-.4 1.1-1.1 2.4-2.1 3.7" />
                          <path d="M6.3 6.3C3.6 8.2 2.4 11 1.3 12c1.1 1 5.3 7.2 10.7 7.2 1 0 2-.1 2.9-.4" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                          <path d="M2.5 12s3.8-7 9.5-7 9.5 7 9.5 7-3.8 7-9.5 7-9.5-7-9.5-7Z" />
                          <path d="M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7Z" />
                        </svg>
                      )}
                    </button>
                  </div>
                ) : null}
                {dialogMode === "create" && createError ? <div className="text-sm text-rose-600">{createError}</div> : null}
                {dialogMode === "edit" && updateError ? <div className="text-sm text-rose-600">{updateError}</div> : null}
                <div className="flex items-center justify-end gap-2">
                  <Button
                    onClick={() => {
                      void (dialogMode === "create" ? handleCreateUser() : handleUpdateUser());
                    }}
                  >
                    {dialogMode === "create"
                      ? isCreating
                        ? "Creating..."
                        : "Save agent"
                      : isUpdating
                        ? "Updating..."
                        : "Update agent"}
                  </Button>
                  <Button variant="outline" onClick={closeDialog}>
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
            if (!open) closeConfirmDialog();
          }}
          title={
            confirmAction?.type === "delete"
              ? confirmAction.scope === "bulk"
                ? "Delete selected agents"
                : "Delete agent"
              : confirmAction?.type === "activate"
                ? confirmAction.scope === "bulk"
                  ? "Activate selected agents"
                  : "Activate agent"
                : confirmAction?.scope === "bulk"
                  ? "Suspend selected agents"
                  : "Suspend agent"
          }
          description={
            confirmAction?.type === "delete"
              ? "This action will remove the selected agent record."
              : confirmAction?.type === "activate"
                ? "This action will mark the selected agent as active."
                : "This action will mark the selected agent as suspended."
          }
          confirmLabel={
            confirmAction?.type === "delete" ? "Delete" : confirmAction?.type === "activate" ? "Activate" : "Suspend"
          }
          tone={confirmAction?.type === "delete" ? "danger" : "default"}
          onConfirm={() => {
            void handleConfirmAction();
          }}
        />

        {resetDialogOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8">
            <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xl font-semibold text-slate-900">Reset password</div>
                </div>
                <button
                  type="button"
                  onClick={closeResetDialog}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                  aria-label="Close dialog"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div className="relative">
                  <Input
                    value={resetForm.password}
                    onChange={(value) => setResetForm((current) => ({ ...current, password: value }))}
                    placeholder="New password"
                    type={showResetPassword ? "text" : "password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((current) => !current)}
                    aria-label={showResetPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showResetPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 102.8 2.8" />
                        <path d="M9.9 5.1A10.8 10.8 0 0112 4.8c5.5 0 9.7 4.2 10.7 7.2-.4 1.1-1.1 2.4-2.1 3.7" />
                        <path d="M6.3 6.3C3.6 8.2 2.4 11 1.3 12c1.1 1 5.3 7.2 10.7 7.2 1 0 2-.1 2.9-.4" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                        <path d="M2.5 12s3.8-7 9.5-7 9.5 7 9.5 7-3.8 7-9.5 7-9.5-7-9.5-7Z" />
                        <path d="M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7Z" />
                      </svg>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    value={resetForm.confirmPassword}
                    onChange={(value) => setResetForm((current) => ({ ...current, confirmPassword: value }))}
                    placeholder="Confirm password"
                    type={showResetConfirmPassword ? "text" : "password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetConfirmPassword((current) => !current)}
                    aria-label={showResetConfirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showResetConfirmPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 102.8 2.8" />
                        <path d="M9.9 5.1A10.8 10.8 0 0112 4.8c5.5 0 9.7 4.2 10.7 7.2-.4 1.1-1.1 2.4-2.1 3.7" />
                        <path d="M6.3 6.3C3.6 8.2 2.4 11 1.3 12c1.1 1 5.3 7.2 10.7 7.2 1 0 2-.1 2.9-.4" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-5 w-5">
                        <path d="M2.5 12s3.8-7 9.5-7 9.5 7 9.5 7-3.8 7-9.5 7-9.5-7-9.5-7Z" />
                        <path d="M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7Z" />
                      </svg>
                    )}
                  </button>
                </div>
                {resetError ? <div className="text-sm text-rose-600">{resetError}</div> : null}
                <div className="flex items-center justify-end gap-2">
                  <Button
                    onClick={() => {
                      void handleChangePassword();
                    }}
                  >
                    {isResetting ? "Resetting..." : "Reset password"}
                  </Button>
                  <Button variant="outline" onClick={closeResetDialog}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <Card>
          <SectionHeading title="Agent table" subtitle="Searchable and paginated at a page size of 10." />
          <TableFrame
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          >
            {error ? <EmptyState title="Unable to load agents" description={error} /> : null}
            {!error && isLoading ? <div className="text-sm text-slate-500">Loading agents...</div> : null}
            {!error && !isLoading ? (
              <>
                <DataTable
                  rows={rows}
                  columns={columns}
                  getRowKey={(agent) => agent.uuid}
                  getRowActions={(agent) => [
                    {
                      label: "Edit",
                      onSelect: () => {
                        openEditDialog(agent);
                      }
                    },
                    {
                      label: "Reset password",
                      onSelect: () => {
                        openResetDialog(agent);
                      }
                    },
                    {
                      label: agent.status === "active" ? "Suspend" : "Activate",
                      onSelect: () => {
                        openConfirmDialog(agent.status === "active" ? "suspend" : "activate", "single", [agent.uuid]);
                      }
                    },
                    {
                      label: "Delete",
                      tone: "danger",
                      onSelect: () => {
                        openConfirmDialog("delete", "single", [agent.uuid]);
                      }
                    }
                  ]}
                  getBulkActions={(selectedRows) => [
                    ...(selectedRows.some((row) => row.status === "active")
                      ? [
                          {
                            label: `Suspend ${selectedRows.filter((row) => row.status === "active").length} selected`,
                            onSelect: () => {
                              openConfirmDialog(
                                "suspend",
                                "bulk",
                                selectedRows.filter((row) => row.status === "active").map((row) => row.uuid)
                              );
                            }
                          }
                        ]
                      : []),
                    ...(selectedRows.some((row) => row.status === "suspended")
                      ? [
                          {
                            label: `Activate ${selectedRows.filter((row) => row.status === "suspended").length} selected`,
                            onSelect: () => {
                              openConfirmDialog(
                                "activate",
                                "bulk",
                                selectedRows.filter((row) => row.status === "suspended").map((row) => row.uuid)
                              );
                            }
                          }
                        ]
                      : []),
                    {
                      label: `Delete ${selectedRows.length} selected`,
                      tone: "danger",
                      onSelect: () => {
                        openConfirmDialog("delete", "bulk", selectedRows.map((row) => row.uuid));
                      }
                    }
                  ]}
                />
                <div className="pt-4">
                  <Pagination
                    page={page}
                    totalPages={Math.max(Math.ceil(totalCount / pageSize), 1)}
                    onPageChange={setPage}
                  />
                </div>
              </>
            ) : null}
          </TableFrame>
        </Card>
      </div>
    </AppShell>
  );
}
