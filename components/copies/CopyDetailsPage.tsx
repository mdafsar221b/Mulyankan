"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Trash2 } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, PageHeader, StatusBadge, statusTone } from "@/components/shared/Primitives";
import { calculateProgress } from "@/lib/calculations";
import { copyStatuses, paymentStatuses } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/utils";

export function CopyDetailsPage({ id }: { id: string }) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["copy", id],
    queryFn: async () => {
      const res = await fetch(`/api/copies/${id}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
  });
  const patch = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(`/api/copies/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["copy", id] }),
  });
  const remove = useMutation({
    mutationFn: async () => {
      if (!confirm("Delete this copy and its questions?")) return;
      await fetch(`/api/copies/${id}`, { method: "DELETE" });
      window.location.href = "/copies";
    },
  });
  if (query.isLoading) return <LoadingState label="Loading copy" />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;
  const { copy, institute, questions, activity } = query.data;
  const evaluated = questions.filter((q: any) => q.status === "Evaluated").length;
  const progress = calculateProgress(evaluated, copy.totalQuestions);
  return (
    <div className="space-y-4">
      <PageHeader title={copy.testTitle} kicker={`${institute?.name || "Institute"} · ${copy.paper}`} actions={<button className="btn" onClick={() => remove.mutate()}><Trash2 size={17} />Delete</button>} />
      <section className="panel p-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={statusTone(copy.status) as any}>{copy.status}</StatusBadge>
          <StatusBadge tone={statusTone(copy.paymentStatus) as any}>{copy.paymentStatus}</StatusBadge>
          <span className="text-sm text-gray-500">Due {formatDate(copy.dueDate)}</span>
          <span className="ml-auto text-sm font-semibold">{formatMoney(copy.expectedAmount)}</span>
        </div>
        <div className="mt-4 flex items-center gap-3 text-sm">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"><div className="h-full bg-gray-900" style={{ width: `${progress}%` }} /></div>
          {evaluated}/{copy.totalQuestions}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label><span className="label">Work status</span><select className="field" value={copy.status} onChange={(e) => patch.mutate({ status: e.target.value })}>{copyStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label><span className="label">Payment status</span><select className="field" value={copy.paymentStatus} onChange={(e) => patch.mutate({ paymentStatus: e.target.value })}>{paymentStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
      </section>
      <section>
        <h2 className="mb-2 text-base font-semibold">Questions</h2>
        {!questions.length ? <EmptyState title="No questions generated." /> : (
          <div className="divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200 bg-white">
            {questions.map((q: any) => (
              <Link key={q._id} href={`/copies/${id}/questions/${q._id}`} className="flex min-h-14 items-center gap-3 p-3 hover:bg-gray-50">
                <div className="grid size-8 shrink-0 place-items-center rounded-md bg-gray-100 text-sm font-medium">{q.questionNumber}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{q.questionTitle || q.questionLabel}</p>
                  <p className="text-xs text-gray-500">{q.marksAwarded ?? "-"} / {q.maximumMarks} marks</p>
                </div>
                <StatusBadge tone={statusTone(q.status) as any}>{q.status}</StatusBadge>
                <ChevronRight size={17} className="text-gray-400" />
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Overall remarks</h2>
        <div className="mt-3 grid gap-3">
          <textarea className="field min-h-20" placeholder="Overall strengths" defaultValue={copy.overallStrengths} onBlur={(e) => patch.mutate({ overallStrengths: e.target.value })} />
          <textarea className="field min-h-20" placeholder="Improvement suggestions" defaultValue={copy.improvementSuggestions} onBlur={(e) => patch.mutate({ improvementSuggestions: e.target.value })} />
          <textarea className="field min-h-20" placeholder="Overall evaluator remark" defaultValue={copy.overallRemark} onBlur={(e) => patch.mutate({ overallRemark: e.target.value })} />
        </div>
      </section>
      <section>
        <h2 className="mb-2 text-base font-semibold">Activity</h2>
        <div className="panel divide-y divide-gray-100">
          {activity.map((item: any) => <p key={item._id} className="p-3 text-sm text-gray-600">{item.description} · {formatDate(item.createdAt)}</p>)}
        </div>
      </section>
    </div>
  );
}
