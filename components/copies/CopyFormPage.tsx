"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { copySchema } from "@/lib/validations/schemas";
import { paperOptions, rateTypes } from "@/lib/constants";
import { PageHeader } from "@/components/shared/Primitives";

export function CopyFormPage() {
  const router = useRouter();
  const form = useForm<any>({
    resolver: zodResolver(copySchema),
    defaultValues: { assignedDate: new Date().toISOString().slice(0, 10), totalQuestions: 10, maximumMarks: 125, rateType: "Per copy", rateAmount: 500, paymentStatus: "Not Invoiced", status: "Assigned", paper: "GS Paper 2", evaluationType: "Full copy" },
  });
  const institutes = useQuery({ queryKey: ["institutes"], queryFn: async () => (await (await fetch("/api/institutes")).json()).data || [] });
  const create = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/copies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: (copy) => router.push(`/copies/${copy._id}`),
  });
  const submit = (action: "pending" | "start") => form.handleSubmit((data) => create.mutate({ ...data, action }))();
  return (
    <form className="mx-auto max-w-2xl space-y-4" onSubmit={(e) => e.preventDefault()}>
      <PageHeader title="Add Copy" />
      <Section title="Assignment">
        <Field label="Institute" error={form.formState.errors.instituteId?.message as string}><select className="field" {...form.register("instituteId")}><option value="">Select institute</option>{institutes.data?.map((item: any) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></Field>
        <Field label="Test title" error={form.formState.errors.testTitle?.message as string}><input className="field" {...form.register("testTitle")} placeholder="GS Paper 2 Mock Test 08" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Paper"><input list="papers" className="field" {...form.register("paper")} /><datalist id="papers">{paperOptions.map((paper) => <option key={paper} value={paper} />)}</datalist></Field>
          <Field label="Subject"><input className="field" {...form.register("subject")} placeholder="Polity" /></Field>
          <Field label="Assigned date"><input type="date" className="field" {...form.register("assignedDate")} /></Field>
          <Field label="Due date"><input type="date" className="field" {...form.register("dueDate")} /></Field>
        </div>
      </Section>
      <Section title="Candidate">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Student name"><input className="field" {...form.register("studentName")} /></Field>
          <Field label="Roll number"><input className="field" {...form.register("rollNumber")} /></Field>
          <Field label="Copy reference"><input className="field" {...form.register("copyReference")} /></Field>
          <Field label="Batch name"><input className="field" {...form.register("batchName")} /></Field>
        </div>
      </Section>
      <Section title="Copy structure">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Total questions"><input type="number" className="field" {...form.register("totalQuestions")} /></Field>
          <Field label="Maximum marks"><input type="number" className="field" {...form.register("maximumMarks")} /></Field>
          <Field label="Evaluation type"><input className="field" {...form.register("evaluationType")} /></Field>
        </div>
      </Section>
      <Section title="Payment">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Rate type"><select className="field" {...form.register("rateType")}>{rateTypes.map((type) => <option key={type}>{type}</option>)}</select></Field>
          <Field label="Rate amount"><input type="number" className="field" {...form.register("rateAmount")} /></Field>
        </div>
      </Section>
      <Section title="Notes">
        <Field label="Instructions from institute"><textarea className="field min-h-24" {...form.register("instituteInstructions")} /></Field>
      </Section>
      {create.isError ? <p className="text-sm text-red-700">{(create.error as Error).message}</p> : null}
      <div className="sticky bottom-16 flex gap-2 rounded-lg border border-gray-200 bg-white p-2 md:bottom-4">
        <button type="button" className="btn flex-1" onClick={() => submit("pending")} disabled={create.isPending}><Save size={17} />Save Pending</button>
        <button type="button" className="btn btn-primary flex-1" onClick={() => submit("start")} disabled={create.isPending}>Save & Start</button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel space-y-3 p-4"><h2 className="text-base font-semibold">{title}</h2>{children}</section>;
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return <label className="block"><span className="label">{label}</span>{children}{error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : null}</label>;
}
