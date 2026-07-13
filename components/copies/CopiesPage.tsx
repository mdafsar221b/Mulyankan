"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Filter, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, ErrorState, LoadingState, PageHeader, StatusBadge, statusTone } from "@/components/shared/Primitives";
import { calculateProgress } from "@/lib/calculations";
import { cn, formatDate, formatMoney } from "@/lib/utils";

const tabs = ["All", "Assigned", "In Progress", "Completed", "Submitted"];

export function CopiesPage() {
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const qs = useMemo(() => new URLSearchParams({ status, search, limit: "30" }).toString(), [status, search]);
  const query = useQuery({
    queryKey: ["copies", qs],
    queryFn: async () => {
      const res = await fetch(`/api/copies?${qs}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
  });
  return (
    <div>
      <PageHeader title="Copies" actions={<Link className="btn btn-primary" href="/copies/new"><Plus size={17} />Add</Link>} />
      <div className="mb-3 flex gap-2">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400" size={17} />
          <input className="field pl-9" placeholder="Search copies" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <button className="btn" aria-label="Filters"><Filter size={17} /></button>
      </div>
      <div className="mb-3 flex gap-1 overflow-x-auto rounded-md border border-gray-200 bg-white p-1">
        {tabs.map((tab) => <button key={tab} className={cn("min-h-9 whitespace-nowrap rounded px-3 text-sm", status === tab && "bg-gray-900 text-white")} onClick={() => setStatus(tab)}>{tab === "Assigned" ? "Pending" : tab}</button>)}
      </div>
      {query.isLoading ? <LoadingState label="Loading copies" /> : null}
      {query.isError ? <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} /> : null}
      {query.data && !query.data.items.length ? <EmptyState title="No copies found." /> : null}
      <div className="space-y-2">
        {query.data?.items.map((copy: any) => (
          <Link key={copy._id} href={`/copies/${copy._id}`} className="panel block p-3 hover:bg-gray-50">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{copy.testTitle}</p>
                <p className="text-xs text-gray-500">{copy.institute?.name || "Institute"} · {copy.paper}{copy.studentName ? ` · ${copy.studentName}` : ""}</p>
              </div>
              <StatusBadge tone={statusTone(copy.status) as any}>{copy.status === "Assigned" ? "Pending" : copy.status}</StatusBadge>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100"><div className="h-full bg-gray-900" style={{ width: `${calculateProgress(copy.questionStats.evaluated, copy.totalQuestions)}%` }} /></div>
              {copy.questionStats.evaluated}/{copy.totalQuestions}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <span>Due {formatDate(copy.dueDate)}</span>
              <span>{formatMoney(copy.expectedAmount)} expected</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
