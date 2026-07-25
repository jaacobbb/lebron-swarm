"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Network, BarChart3, Play, BookOpen, Home } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/network", label: "Network", icon: Network },
  { href: "/reactions", label: "Reactions", icon: BarChart3 },
  { href: "/story", label: "Story", icon: Play },
  { href: "/methodology", label: "Methodology", icon: BookOpen },
];

export function Navigation({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 glass border-b border-[--border]",
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="font-mono font-bold text-sm tracking-widest text-[--cyan] hover:text-[--text] transition-colors"
        >
          LEGACY<span className="text-[--text-dim]">{"//"}&#8203;</span>SHIFT
        </Link>
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  active
                    ? "text-[--cyan] bg-[--cyan-glow]"
                    : "text-[--text-muted] hover:text-[--text] hover:bg-[--bg-card]"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
