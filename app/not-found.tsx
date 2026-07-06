import Link from "next/link";
import { AppShell, Button, Card, SectionHeading } from "@/components/ui";

export default function NotFoundPage() {
  return (
    <AppShell title="Page not found" subtitle="The page you&apos;re looking for does not exist.">
      <div className="space-y-6">
        <Card>
          <SectionHeading title="404" subtitle="This route could not be found in the mock dashboard." />
          <p className="text-sm text-slate-600">
            The page may have been moved, deleted, or the link may be incorrect.
          </p>
          <div className="mt-6">
            <Link href="/dashboard">
              <Button>Go to dashboard</Button>
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
