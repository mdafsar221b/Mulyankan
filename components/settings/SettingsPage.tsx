import { Download } from "lucide-react";
import { PageHeader } from "@/components/shared/Primitives";

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Settings" />
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Profile</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label><span className="label">Name</span><input className="field" defaultValue="Sudipa" /></label>
          <label><span className="label">Email</span><input className="field" type="email" defaultValue="demo@mulyankan.local" /></label>
          <label><span className="label">Currency</span><input className="field" defaultValue="INR" /></label>
          <label><span className="label">Time zone</span><input className="field" defaultValue="Asia/Kolkata" /></label>
        </div>
      </section>
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Evaluation defaults</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label><span className="label">Default paper</span><input className="field" defaultValue="GS Paper 2" /></label>
          <label><span className="label">Default rate</span><input className="field" type="number" defaultValue="500" /></label>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" defaultChecked />Autosave questions</label>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" defaultChecked />Open quick entry first</label>
        </div>
      </section>
      <section className="panel p-4">
        <h2 className="text-base font-semibold">Data</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="btn" href="/api/export/copies"><Download size={17} />Export copies</a>
          <a className="btn" href="/api/export/payments"><Download size={17} />Export payments</a>
          <button className="btn" disabled title="Use the seed command to reset demo data.">Clear demo data</button>
        </div>
      </section>
    </div>
  );
}
