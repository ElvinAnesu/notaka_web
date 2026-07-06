import Link from "next/link";
import { AppShell, Card, SectionHeading } from "@/components/ui";
import { lookupTableNames, type LookupTableName } from "@/lib/lookup-config";

function formatLookupLabel(tableName: LookupTableName) {
  return tableName
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export default function LookupsPage() {
  return (
    <AppShell title="Lookup management">
      <div className="space-y-6">
        <Card>
          <SectionHeading title="Lookup fields" subtitle="Click a table to manage its values." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lookupTableNames.map((tableName) => (
              <Link
                key={tableName}
                href={`/lookups/${encodeURIComponent(tableName)}`}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-[#0D2131]"
              >
                <div className="font-semibold text-slate-900">{formatLookupLabel(tableName)}</div>
                <div className="mt-2 text-sm text-slate-500">Manage {formatLookupLabel(tableName).toLowerCase()} values.</div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
