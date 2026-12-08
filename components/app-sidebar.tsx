"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Network,
  Users,
  Image as ImageIcon,
  FileText,
  Dna,
  Gem,
  Shield,
  Settings,
  LogOut,
} from "lucide-react";
import { useMe, useLogout } from "@/hooks/api/useAuth";
import { useT } from "@/providers/I18nProvider";
import { ScrollRoller } from "@/components/vansham/FarmaanScroll";

export const NAV_ITEMS = [
  { name: "मुख पृष्ठ", key: "nav.home" as const, href: "/dashboard", icon: Home, exact: true },
  { name: "वंश वृक्ष", key: "nav.tree" as const, href: "/dashboard/family-tree", icon: Network },
  { name: "सदस्य", key: "nav.members" as const, href: "/dashboard/members", icon: Users },
  { name: "चित्र दीर्घा", key: "nav.gallery" as const, href: "/dashboard/gallery", icon: ImageIcon },
  { name: "दस्तावेज़", key: "nav.documents" as const, href: "/dashboard/documents", icon: FileText },
  { name: "डीएनए खोज", key: "nav.dna" as const, href: "/dashboard/dna-discovery", icon: Dna },
  { name: "कुल रत्न", key: "nav.kul" as const, href: "/dashboard/kul-ratna", icon: Gem },
  { name: "प्रशासन", key: "nav.admin" as const, href: "/dashboard/admin", icon: Shield },
];

function Logo() {
  return (
    <svg width="44" height="44" viewBox="0 0 46 46" aria-hidden="true">
      <circle cx="23" cy="23" r="21" fill="#7A1220" stroke="#E9C46A" strokeWidth="2" />
      <circle cx="23" cy="23" r="16.5" fill="none" stroke="#E9C46A" strokeWidth="1" strokeDasharray="2 2.5" />
      <path d="M23 33V21M23 25c-4-1-7-4-7-8M23 22c4-1 7-4 7-8M23 29c-3 0-5-2-6-4M23 28c3 0 5-2 6-4" stroke="#E9C46A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2" fill="#E9C46A" />
      <circle cx="30" cy="13" r="2" fill="#E9C46A" />
      <circle cx="23" cy="12" r="2.2" fill="#E9C46A" />
    </svg>
  );
}

export function VansamLogo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 px-1.5">
      <Logo />
      <div>
        <div className="font-display text-[27px] leading-none text-maroon">वंशम</div>
        <div className="font-accent italic text-sm tracking-[0.14em] text-[#8A5A1A] mt-[3px]">
          REGISTRY
        </div>
      </div>
    </Link>
  );
}

const Rule = () => (
  <div
    className="h-px"
    style={{ background: "linear-gradient(90deg,transparent,#A67420,transparent)" }}
  />
);

/** The navigation as a hanging farmaan scroll — as tall as its content, never stretched to the page bottom. */
export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: user } = useMe();
  const logout = useLogout();
  const t = useT();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "व";
  const profileOn = pathname.startsWith("/dashboard/profile");
  const settingsOn = pathname.startsWith("/dashboard/settings");

  const itemCls = (on: boolean) =>
    `vs-nav flex items-center gap-3.5 min-h-[46px] px-3.5 rounded-[10px] text-base border transition-colors ${
      on
        ? "text-[#FBEFD0] font-semibold border-gold shadow-[0_2px_6px_rgba(94,14,24,.35)]"
        : "text-[#3A2214] font-medium border-transparent"
    }`;
  const onBg = { background: "linear-gradient(#8A1626,#6A0F1C)" };

  return (
    <div className="w-[332px] max-w-full px-[42px] pt-3.5 pb-5">
      <ScrollRoller small />
      <div
        className="vs-paper mx-0.5 flex flex-col gap-5 px-3 pt-5 pb-[22px]"
        style={{ borderColor: "#B8862B" }}
      >
        <VansamLogo />
        <Rule />
        <nav aria-label={t("nav.workspace")} className="flex flex-col gap-1">
          <div className="px-3 pb-2 text-xs font-semibold tracking-[0.2em] text-[#8A5A1A]">
            {t("nav.workspace")}
          </div>
          {NAV_ITEMS.map((n) => {
            const on = isActive(n.href, n.exact);
            return (
              <Link
                key={n.href}
                data-tour={n.href}
                href={n.href}
                onClick={onNavigate}
                className={itemCls(on)}
                style={on ? onBg : undefined}
                aria-current={on ? "page" : undefined}
              >
                <n.icon className="size-5 shrink-0" strokeWidth={1.8} />
                {t(n.key)}
              </Link>
            );
          })}
        </nav>
        <Rule />
        <div className="flex flex-col gap-2">
          <Link
            data-tour="/dashboard/settings"
            href="/dashboard/settings"
            onClick={onNavigate}
            className={itemCls(settingsOn)}
            style={settingsOn ? onBg : undefined}
          >
            <Settings className="size-5 shrink-0" strokeWidth={1.8} />
            {t("nav.settings")}
          </Link>
          <Link
            data-tour="/dashboard/profile"
            href="/dashboard/profile"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl border p-3 transition-colors"
            style={
              profileOn
                ? { ...onBg, borderColor: "#D4A843", color: "#FBEFD0" }
                : { background: "rgba(251,241,212,.55)", borderColor: "#B8862B" }
            }
          >
            <div className="flex size-[42px] shrink-0 items-center justify-center rounded-full border-2 border-gold bg-maroon font-display text-lg text-[#F1D58A]">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold">
                {user?.name || "—"}
              </div>
              <div
                className="text-xs tracking-[0.08em]"
                style={{ color: profileOn ? "#E9D3A0" : "#8A5A1A" }}
              >
                {t("nav.profile")}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="vs-nav flex min-h-[42px] items-center gap-3.5 rounded-[10px] px-3.5 text-[15px] font-medium text-[#8A2A1E] transition-colors"
          >
            <LogOut className="size-5 shrink-0" strokeWidth={1.8} />
            {t("nav.logout")}
          </button>
        </div>
      </div>
      <ScrollRoller small />
    </div>
  );
}
