import { AppShell, Card, Pill, SectionHeading } from "@/components/ui";
import { fetchNotifications, markAllNotificationsAsRead } from "@/lib/server-actions/notifications-actions";
import { formatDate } from "@/lib/utility-functions";

export default async function NotificationsPage() {
  await markAllNotificationsAsRead();
  const notifications = await fetchNotifications();

  return (
    <AppShell title="Notifications" subtitle="Notification records rendered from Supabase.">
      <div className="space-y-6">
        <Card>
          <SectionHeading title="Notification feed" subtitle="No interactions are attached yet." />
          <div className="space-y-3">
            {notifications.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-medium text-slate-900">{item.message}</div>
                  <div className="mt-1 text-sm text-slate-500">{item.created_at ? formatDate(item.created_at, true) : "-"}</div>
                </div>
                <Pill tone={item.is_read ? "neutral" : "brand"}>{item.is_read ? "read" : "unread"}</Pill>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
