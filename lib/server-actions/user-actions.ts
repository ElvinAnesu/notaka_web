"use server";

import { supabaseServer } from "@/lib/supabase-server";

export type ProfileUserRecord = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type FetchUsersParams = {
  search?: string;
  page?: number;
  pageSize?: number;
  role?: string;
  roleMode?: "eq" | "neq";
};

export type FetchUsersResult = {
  users: ProfileUserRecord[];
  totalCount: number;
};

function buildSearchClause(search: string) {
  const sanitized = search.trim().replace(/[%_,()]/g, " ");
  const normalized = sanitized.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "";
  }

  return [
    `id.ilike.%${normalized}%`,
    `full_name.ilike.%${normalized}%`,
    `email.ilike.%${normalized}%`,
    `phone.ilike.%${normalized}%`,
    `role.ilike.%${normalized}%`,
    `status.ilike.%${normalized}%`
  ].join(",");
}

export async function fetchUsers({
  search = "",
  page = 1,
  pageSize = 10,
  role,
  roleMode = "neq"
}: FetchUsersParams = {}): Promise<FetchUsersResult> {
  const rangeStart = (page - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize - 1;
  const searchClause = buildSearchClause(search);

  let query = supabaseServer
    .from("profile")
    .select("*", { count: "exact" })
    .order("full_name", { ascending: true })
    .range(rangeStart, rangeEnd);

  if (role) {
    query =
      roleMode === "eq"
        ? query.eq("role", role)
        : query.neq("role", role);
  } else {
    query = query.neq("role", "agent");
  }
  if (searchClause) {
    query = query.or(searchClause);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return {
    users: data ?? [],
    totalCount: count ?? 0
  };
}

export type CreateUserInput = {
  fullName: string;
  email: string;
  role: string;
  password: string;
};

export type CreateUserResult = {
  id: string;
};

export async function createUser(input: CreateUserInput): Promise<CreateUserResult> {
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const role = input.role.trim();
  const password = input.password;

  if (!fullName) {
    throw new Error("Full name is required.");
  }

  if (!email) {
    throw new Error("Email is required.");
  }

  if (!role) {
    throw new Error("Role is required.");
  }

  if (!password) {
    throw new Error("Password is required.");
  }

  const { data: authData, error: authError } = await supabaseServer.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName
    }
  });

  if (authError) {
    throw new Error(authError.message);
  }

  const authUser = authData.user;

  if (!authUser) {
    throw new Error("User authentication record was not created.");
  }

  const now = new Date().toISOString();
  const { error: profileError } = await supabaseServer.from("profile").insert({
    id: authUser.id,
    full_name: fullName,
    email,
    phone: null,
    role,
    status: "active",
    created_at: now,
    updated_at: now
  });

  if (profileError) {
    await supabaseServer.auth.admin.deleteUser(authUser.id);
    throw new Error(profileError.message);
  }

  return { id: authUser.id };
}

export type ChangePasswordInput = {
  userId: string;
  password: string;
};

export async function changePassword(input: ChangePasswordInput): Promise<CreateUserResult> {
  const userId = input.userId.trim();
  const password = input.password;

  if (!userId) {
    throw new Error("User id is required.");
  }

  if (!password) {
    throw new Error("Password is required.");
  }

  const { data, error } = await supabaseServer.auth.admin.updateUserById(userId, {
    password
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error("User password was not updated.");
  }

  return { id: data.user.id };
}

export type UpdateUserInput = {
  userId: string;
  fullName: string;
  role: string;
};

export async function updateUser(input: UpdateUserInput): Promise<CreateUserResult> {
  const userId = input.userId.trim();
  const fullName = input.fullName.trim();
  const role = input.role.trim();

  if (!userId) {
    throw new Error("User id is required.");
  }

  if (!fullName) {
    throw new Error("Full name is required.");
  }

  if (!role) {
    throw new Error("Role is required.");
  }

  const { data, error } = await supabaseServer
    .from("profile")
    .update({
      full_name: fullName,
      role,
      updated_at: new Date().toISOString()
    })
    .eq("id", userId)
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("User was not updated.");
  }

  return { id: data.id };
}

type UserIdInput = string | string[];

function normalizeUserIds(userIds: UserIdInput) {
  return Array.isArray(userIds) ? userIds.map((userId) => userId.trim()).filter(Boolean) : [userIds.trim()].filter(Boolean);
}

async function updateUserStatus(userIds: UserIdInput, status: "suspended" | "active") {
  const normalizedUserIds = normalizeUserIds(userIds);

  if (normalizedUserIds.length === 0) {
    throw new Error("At least one user id is required.");
  }

  const { data, error } = await supabaseServer
    .from("profile")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .in("id", normalizedUserIds)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    throw new Error("No matching users were updated.");
  }

  return { ids: data.map((user) => user.id) };
}

export async function suspendUser(userIds: UserIdInput) {
  return updateUserStatus(userIds, "suspended");
}

export async function activateUser(userIds: UserIdInput) {
  return updateUserStatus(userIds, "active");
}

export async function deleteUser(userIds: UserIdInput) {
  const normalizedUserIds = normalizeUserIds(userIds);

  if (normalizedUserIds.length === 0) {
    throw new Error("At least one user id is required.");
  }

  const { data: surveyRows, error: surveyError } = await supabaseServer
    .from("survey_responses")
    .select("agent_id")
    .in("agent_id", normalizedUserIds);

  if (surveyError) {
    throw new Error(surveyError.message);
  }

  if (surveyRows && surveyRows.length > 0) {
    const blockedUserIds = [...new Set(surveyRows.map((row) => row.agent_id))];
    throw new Error(
      blockedUserIds.length === 1
        ? "Cannot delete the selected user because they have associated surveys."
        : "Cannot delete the selected users because one or more have associated surveys."
    );
  }

  const deletedAuthUserIds: string[] = [];
  const authErrors: string[] = [];

  for (const userId of normalizedUserIds) {
    const { error } = await supabaseServer.auth.admin.deleteUser(userId);

    if (error) {
      authErrors.push(`${userId}: ${error.message}`);
      continue;
    }

    deletedAuthUserIds.push(userId);
  }

  if (deletedAuthUserIds.length > 0) {
    const { error: profileError } = await supabaseServer.from("profile").delete().in("id", deletedAuthUserIds);

    if (profileError) {
      throw new Error(profileError.message);
    }
  }

  if (authErrors.length > 0) {
    throw new Error(
      authErrors.length === 1
        ? authErrors[0]
        : `Some users could not be deleted: ${authErrors.join("; ")}`
    );
  }

  if (deletedAuthUserIds.length === 0) {
    throw new Error("No matching users were deleted.");
  }

  return { ids: deletedAuthUserIds };
}
