"use server";

import { supabaseServer } from "@/lib/supabase-server";

export type NotificationRow = {
  id: string;
  message: string;
  is_read: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

export async function fetchNotifications(): Promise<NotificationRow[]> {
  const { data, error } = await supabaseServer
    .from("notifications")
    .select("id, message, is_read, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function markAllNotificationsAsRead(): Promise<void> {
  const { error } = await supabaseServer
    .from("notifications")
    .update({
      is_read: true,
      updated_at: new Date().toISOString()
    })
    .eq("is_read", false);

  if (error) {
    throw new Error(error.message);
  }
}
