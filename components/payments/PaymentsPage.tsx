"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/shared/Primitives";
import { formatDate, formatMoney } from "@/lib/utils";

export function PaymentsPage() {
  const client = useQueryClient();
  const [form, setForm] = useState({ instituteId: "", amount: "", paymentDate: new Date().toISOString().slice(0, 10), paymentMethod: "UPI", referenceNumber: "" });
  const query = useQuery({
    queryKey: ["payments"],
    queryFn: async () => {
      const res = await fetch("/api/payments");
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
  });
  const create = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, amount: Number(form.amount), copyIds: [] }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      setForm({ ...form, amount: "", referenceNumber: "" });
      client.invalidateQueries({ queryKey: ["payments"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  const summary = useMemo(() => {
    const earned = query.data?.completedCopies.reduce((sum: number, copy: any) => sum + (copy.expectedAmount || 0), 0) || 0;
    const received = query.data?.payments.reduce((sum: number, payment: any) => sum + (payment.amount || 0), 0) || 0;
    return { earned, received, outstanding: Math.max(0, earned - received) };
  }, [query.data]);
  if (query.isLoading) return <LoadingState label="Loading payments" />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;
  return (
    <div className="space-y-4">
      <PageHeader title="Payments" actions={<a className="btn" href="/api/export/payments"><Download size={17} />CSV</a>} />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total earned" value={summary.earned} />
        <Stat label="Total received" value={summary.received} />
        <Stat label="Outstanding" value={summary.outstanding} />
      </section>
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Record payment</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-5">
          <select className="field sm:col-span-2" value={form.instituteId} onChange={(e) => setForm({ ...form, instituteId: e.target.value })}><option value="">Institute</option>{query.data.institutes.map((i: any) => <option key={i._id} value={i._id}>{i.name}</option>)}</select>
          <input className="field" type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input className="field" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
          <button className="btn btn-primary" onClick={() => create.mutate()} disabled={!form.instituteId || !form.amount || create.isPending}><Plus size={17} />Save</button>
        </div>
      </section>
      {!query.data.payments.length ? <EmptyState title="No payments recorded yet." /> : (
        <div className="panel divide-y divide-gray-200">
          {query.data.payments.map((payment: any) => {
            const institute = query.data.institutes.find((i: any) => i._id === payment.instituteId);
            return <div key={payment._id} className="flex items-center justify-between gap-3 p-3 text-sm"><div><p className="font-medium">{institute?.name || "Institute"}</p><p className="text-xs text-gray-500">{payment.paymentMethod} · {formatDate(payment.paymentDate)}</p></div><p className="font-semibold">{formatMoney(payment.amount)}</p></div>;
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="panel p-4"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-xl font-semibold">{formatMoney(value)}</p></div>;
}
