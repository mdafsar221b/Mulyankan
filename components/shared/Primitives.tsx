import { AlertCircle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, actions, kicker }: { title: string; actions?: React.ReactNode; kicker?: string }) {
  return (
    <header className="mb-4 flex items-start justify-between gap-3">
      <div>
        {kicker ? <p className="text-sm text-gray-500">{kicker}</p> : null}
        <h1 className="text-2xl font-semibold tracking-normal text-gray-950">{title}</h1>
      </div>
      {actions}
    </header>
  );
}

export function StatusBadge({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "blue" | "green" | "amber" | "purple" | "red" }) {
  const tones = {
    gray: "border-gray-200 bg-gray-50 text-gray-700",
    blue: "border-blue-200 bg-blue-50 text-blue-700",
    green: "border-green-200 bg-green-50 text-green-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    purple: "border-purple-200 bg-purple-50 text-purple-700",
    red: "border-red-200 bg-red-50 text-red-700",
  };
  return <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function statusTone(status?: string) {
  if (status === "In Progress") return "blue";
  if (status === "Completed" || status === "Paid" || status === "Evaluated") return "green";
  if (status === "Submitted") return "purple";
  if (status === "Pending" || status === "Partially Paid" || status === "Review Needed") return "amber";
  return "gray";
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return <div className="panel p-4 text-sm text-gray-500">{label}...</div>;
}

export function EmptyState({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-2 p-8 text-center">
      <Inbox size={22} className="text-gray-400" />
      <p className="text-sm font-medium">{title}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="panel flex items-center justify-between gap-3 p-4 text-sm">
      <span className="flex items-center gap-2 text-red-700"><AlertCircle size={18} />{message}</span>
      {onRetry ? <button className="btn" onClick={onRetry}>Retry</button> : null}
    </div>
  );
}
