import { AppShell, BarChart, Card, DashboardUserMenu, GaugePreview, LineChart, MetricCard, SectionHeading } from "@/components/ui";
import {
  getAgeDistribution,
  getCompletionTrend,
  getDashboardCards,
  getGenderSplit
} from "@/lib/server-actions/dashboard-actions";

export default async function DashboardPage() {
  const [dashboardCards, completionTrend, genderSplit, ageDistribution] = await Promise.all([
    getDashboardCards(),
    getCompletionTrend(),
    getGenderSplit(),
    getAgeDistribution()
  ]);

  return (
    <AppShell
      title="Dashboard"
      subtitle="Live analytics and operational summaries for administrators and analysts."
      actions={<DashboardUserMenu />}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {dashboardCards.map((card) => (
            <MetricCard key={card.label} {...card} />
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr] xl:items-start">
          <Card>
            <SectionHeading
              title="Survey completion trend"
              subtitle="Weekly completions rendered from live Supabase data."
            />
            <BarChart points={completionTrend} />
          </Card>
          <div className="space-y-6">
            <GaugePreview title="Gender split" points={genderSplit} />
          </div>
        </div>

        <Card>
          <SectionHeading title="Age distribution" subtitle="Age bands rendered by gender from live survey bios." />
          <LineChart categories={ageDistribution.categories} series={ageDistribution.series} />
        </Card>
      </div>
    </AppShell>
  );
}
