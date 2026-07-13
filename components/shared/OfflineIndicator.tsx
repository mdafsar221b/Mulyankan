"use client";

import { useEffect, useState } from "react";

export function OfflineIndicator() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  if (online) return null;
  return <div className="fixed inset-x-4 bottom-20 z-30 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 md:left-auto md:right-4 md:w-80">You are offline. Unsaved changes will need a connection.</div>;
}
