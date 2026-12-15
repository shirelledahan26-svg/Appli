"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/ma-page", label: "Ma page", icon: "heart" },
  { href: "/dispute", label: "Dispute", icon: "bolt" },
  { href: "/bibliotheque", label: "Bibliothèque", icon: "book" },
  { href: "/profil", label: "Profil", icon: "user" },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Navigation principale"
      className="grid shrink-0 grid-cols-4 gap-1 border-t border-line bg-white px-3 pt-2"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      {TABS.map((t) => {
        const on = path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className="flex h-[50px] flex-col items-center justify-center gap-[3px] rounded-2xl text-xs font-extrabold"
            style={{ color: on ? "var(--accent)" : "#6B6676", background: on ? "var(--accent-tint)" : "transparent" }}
          >
            <Icon name={t.icon} size={24} stroke={2} />
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
