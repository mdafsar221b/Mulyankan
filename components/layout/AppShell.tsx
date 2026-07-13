"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, Home, IndianRupee, Library, Plus, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/copies", label: "Copies", icon: FileText },
  { href: "/copies/new", label: "Add", icon: Plus },
  { href: "/payments", label: "Payments", icon: IndianRupee },
  { href: "/remarks", label: "More", icon: BookOpen },
];

const desktop = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/copies", label: "Copies", icon: FileText },
  { href: "/copies/new", label: "Add Copy", icon: Plus },
  { href: "/payments", label: "Payments", icon: IndianRupee },
  { href: "/remarks", label: "Remarks Library", icon: Library },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-gray-200 bg-white px-3 py-4 md:block">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-base font-semibold">
          <span className="grid size-8 place-items-center rounded-md bg-gray-900 text-sm text-white">M</span>
          Mulyankan
        </Link>
        <nav className="space-y-1">
          {desktop.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={cn("flex min-h-10 items-center gap-3 rounded-md px-3 text-sm text-gray-700", active && "bg-gray-100 font-medium text-gray-950")}>
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="mx-auto min-h-screen max-w-5xl px-4 pb-24 pt-4 md:ml-60 md:px-8 md:pb-10 md:pt-6">{children}</main>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-gray-200 bg-white/95 px-1 pt-1 md:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs text-gray-600", active && "font-medium text-gray-950")}>
              <span className={cn("grid size-7 place-items-center rounded-md", item.label === "Add" && "bg-gray-900 text-white")}>
                <Icon size={18} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
