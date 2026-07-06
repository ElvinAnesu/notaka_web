import Link from "next/link";
import { AppShell, Button, Card, SectionHeading } from "@/components/ui";

export default function SurveyNotFoundPage() {
  return (
    <AppShell title="Survey details" subtitle="The requested survey could not be found.">
      <div className="space-y-6">
        <Card>
          <SectionHeading title="Survey not found" subtitle="The survey record may have been removed or the URL is incorrect." />
          <p className="text-sm text-slate-600">
            Please return to the survey list and open a valid survey record.
          </p>
          <div className="mt-6">
            <Link href="/surveys">
              <Button>Back to surveys</Button>
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
