"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle, Clock, FileText, IndianRupee, Plus } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/shared/Primitives";
import { calculateProgress } from "@/lib/calculations";
import { formatDate, formatMoney } from "@/lib/utils";

async function getDashboard() {
  const res = await fetch("/api/dashboard");
  const json = await res.json();
  if (!json.success) throw new Error(json.error.message);
  return json.data;
}

export function DashboardPage() {
  const query = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  if (query.isLoading) return <LoadingState label="Loading dashboard" />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;
  const { stats, recent } = query.data;
  const cards = [
    ["Pending Copies", stats.pendingCopies, Clock],
    ["In Progress", stats.inProgressCopies, FileText],
    ["Completed This Month", stats.completedThisMonth, CheckCircle],
    ["Checked Today", stats.checkedToday, CalendarDays],
    ["Payment Pending", formatMoney(stats.outstandingAmount), IndianRupee],
    ["Total Received", formatMoney(stats.receivedAmount), IndianRupee],
  ] as const;
  return (
    <div>
      <PageHeader
        title={`${greeting}, Sudipa`}
        kicker={formatDate(new Date())}
        actions={<Link href="/copies/new" className="btn btn-primary"><Plus size={17} />Add Copy</Link>}
      />
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="panel p-4">
            <Icon size={18} className="mb-3 text-gray-500" />
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-1 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </section>
      <section className="panel mt-4 p-4">
        <h2 className="text-base font-semibold">Earnings summary</h2>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <MoneyRow label="Earned from completed copies" value={stats.earnedAmount} />
          <MoneyRow label="Payment received" value={stats.receivedAmount} />
          <MoneyRow label="Payment pending" value={stats.outstandingAmount} />
          <MoneyRow label="Potential earnings" value={stats.potentialEarnings} />
          <MoneyRow label="Expected total" value={stats.expectedFinalEarnings} strong />
        </div>
      </section>
      <section className="mt-4">
        <h2 className="mb-2 text-base font-semibold">Current workload</h2>
        {!recent.length ? (
          <EmptyState title="No copies added yet." action={<Link className="btn btn-primary" href="/copies/new">Add your first copy</Link>} />
        ) : (
          <div className="divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200 bg-white">
            {recent.map((copy: any) => (
              <Link key={copy._id} href={`/copies/${copy._id}`} className="block p-3 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{copy.testTitle}</p>
                    <p className="text-xs text-gray-500">{copy.institute?.name || "Institute"} · {copy.paper}</p>
                  </div>
                  <p className="shrink-0 text-sm font-medium">{formatMoney(copy.expectedAmount)}</p>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full bg-gray-900" style={{ width: `${calculateProgress(copy.questionStats.evaluated, copy.totalQuestions)}%` }} />
                  </div>
                  {copy.questionStats.evaluated} of {copy.totalQuestions}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function MoneyRow({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return <div className="flex justify-between gap-3 border-b border-gray-100 pb-2"><span className="text-gray-500">{label}</span><span className={strong ? "font-semibold" : "font-medium"}>{formatMoney(value)}</span></div>;
}
