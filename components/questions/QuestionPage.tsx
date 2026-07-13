"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Mic, Save } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LoadingState, ErrorState, PageHeader, StatusBadge, statusTone } from "@/components/shared/Primitives";
import { questionStatuses } from "@/lib/constants";

export function QuestionPage({ copyId, questionId }: { copyId: string; questionId: string }) {
  const client = useQueryClient();
  const [draft, setDraft] = useState<any>({});
  const [saveState, setSaveState] = useState("Saved");
  const dirty = useRef(false);
  const query = useQuery({
    queryKey: ["copy", copyId],
    queryFn: async () => {
      const res = await fetch(`/api/copies/${copyId}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
  });
  const current = useMemo(() => query.data?.questions.find((q: any) => q._id === questionId), [query.data, questionId]);
  useEffect(() => {
    if (current) setDraft(current);
  }, [current]);
  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      setSaveState("Saving");
      const res = await fetch(`/api/questions/${questionId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      dirty.current = false;
      setSaveState("Saved");
      client.invalidateQueries({ queryKey: ["copy", copyId] });
    },
    onError: () => setSaveState("Error"),
  });
  useEffect(() => {
    if (!dirty.current) return;
    const timer = window.setTimeout(() => mutation.mutate(draft), 900);
    return () => window.clearTimeout(timer);
  }, [draft]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  if (query.isLoading || !current) return <LoadingState label="Loading question" />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;
  const questions = query.data.questions;
  const index = questions.findIndex((q: any) => q._id === questionId);
  const update = (key: string, value: any) => {
    dirty.current = true;
    setSaveState("Unsaved");
    setDraft((prev: any) => ({ ...prev, [key]: value }));
  };
  const appendRemark = (text: string) => update("shortRemark", [draft.shortRemark, text].filter(Boolean).join(" "));
  const voice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Voice input is not supported in this browser.");
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.onresult = (event: any) => appendRemark(event.results[0][0].transcript);
    recognition.start();
  };
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={`Question ${draft.questionNumber}`} kicker={`${query.data.copy.testTitle} · ${index + 1} of ${questions.length}`} actions={<Link className="btn" href={`/copies/${copyId}`}><ArrowLeft size={17} />Copy</Link>} />
      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <StatusBadge tone={statusTone(draft.status) as any}>{draft.status}</StatusBadge>
          <span className="text-sm text-gray-500">{saveState}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label><span className="label">Marks</span><input type="number" className="field" value={draft.marksAwarded ?? ""} onChange={(e) => update("marksAwarded", Number(e.target.value))} /></label>
          <label><span className="label">Max marks</span><input type="number" className="field" value={draft.maximumMarks ?? 0} onChange={(e) => update("maximumMarks", Number(e.target.value))} /></label>
          <label><span className="label">Status</span><select className="field" value={draft.status} onChange={(e) => update("status", e.target.value)}>{questionStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
        <label className="mt-3 block"><span className="label">Short remark</span><textarea className="field min-h-24" value={draft.shortRemark || ""} onChange={(e) => update("shortRemark", e.target.value)} /></label>
        <div className="mt-3 flex flex-wrap gap-2">
          {["Add more dimensions.", "Use clear headings.", "Conclusion is too generic.", "Include examples."].map((remark) => <button key={remark} type="button" className="btn min-h-9 px-2 py-1 text-xs" onClick={() => appendRemark(remark)}>{remark}</button>)}
          <button type="button" className="btn min-h-9 px-2 py-1 text-xs" onClick={voice}><Mic size={15} />Voice</button>
        </div>
      </section>
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Full evaluation</h2>
        <div className="mt-3 grid gap-3">
          <textarea className="field min-h-24" placeholder="Detailed remark" value={draft.detailedRemark || ""} onChange={(e) => update("detailedRemark", e.target.value)} />
          <textarea className="field min-h-20" placeholder="Strengths" value={draft.strengths || ""} onChange={(e) => update("strengths", e.target.value)} />
          <textarea className="field min-h-20" placeholder="Weaknesses" value={draft.weaknesses || ""} onChange={(e) => update("weaknesses", e.target.value)} />
          <textarea className="field min-h-20" placeholder="Improvement suggestion" value={draft.improvementSuggestion || ""} onChange={(e) => update("improvementSuggestion", e.target.value)} />
        </div>
      </section>
      <div className="sticky bottom-16 flex gap-2 rounded-lg border border-gray-200 bg-white p-2 md:bottom-4">
        <Link className="btn flex-1" href={index > 0 ? `/copies/${copyId}/questions/${questions[index - 1]._id}` : `/copies/${copyId}`}>Previous</Link>
        <button className="btn btn-primary flex-1" onClick={() => mutation.mutate({ ...draft, status: draft.status === "Not Started" ? "Draft" : draft.status })}><Save size={17} />Save</button>
        <Link className="btn flex-1" href={index < questions.length - 1 ? `/copies/${copyId}/questions/${questions[index + 1]._id}` : `/copies/${copyId}`}>Next</Link>
      </div>
    </div>
  );
}
