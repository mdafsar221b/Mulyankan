"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/shared/Primitives";
import { remarkCategories } from "@/lib/constants";

export function RemarksPage() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ text: "", category: "Content", tags: "" });
  const query = useQuery({
    queryKey: ["remarks", search],
    queryFn: async () => {
      const res = await fetch(`/api/remarks?search=${encodeURIComponent(search)}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
  });
  const create = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/remarks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      setForm({ ...form, text: "", tags: "" });
      client.invalidateQueries({ queryKey: ["remarks"] });
    },
  });
  const patch = useMutation({
    mutationFn: async ({ id, data }: any) => fetch(`/api/remarks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["remarks"] }),
  });
  if (query.isLoading) return <LoadingState label="Loading remarks" />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;
  return (
    <div className="space-y-4">
      <PageHeader title="Remarks Library" />
      <input className="field" placeholder="Search remarks" value={search} onChange={(e) => setSearch(e.target.value)} />
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Create remark</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{remarkCategories.map((c) => <option key={c}>{c}</option>)}</select>
          <input className="field sm:col-span-2" placeholder="Remark text" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
          <button className="btn btn-primary" onClick={() => create.mutate()} disabled={!form.text}><Plus size={17} />Add</button>
        </div>
      </section>
      {!query.data.length ? <EmptyState title="No remarks found." /> : (
        <div className="panel divide-y divide-gray-200">
          {query.data.map((remark: any) => (
            <div key={remark._id} className="flex gap-3 p-3">
              <button aria-label="Favorite remark" onClick={() => patch.mutate({ id: remark._id, data: { isFavorite: !remark.isFavorite } })}><Star size={18} className={remark.isFavorite ? "fill-gray-900" : ""} /></button>
              <div className="min-w-0 flex-1"><p className="break-words text-sm">{remark.text}</p><p className="mt-1 text-xs text-gray-500">{remark.category} · used {remark.usageCount || 0}</p></div>
              <button aria-label="Delete remark" onClick={() => patch.mutate({ id: remark._id, data: { isActive: false } })}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
