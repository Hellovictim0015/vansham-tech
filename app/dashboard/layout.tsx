"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AppSidebar, VansamLogo } from "@/components/app-sidebar";
import { SacredBg } from "@/components/vansham/SacredBg";
import { useMe } from "@/hooks/api/useAuth";

function Splash() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background">
      <SacredBg fixed cx="50%" cy="50%" size={620} />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <div className="size-14 animate-spin rounded-full border-4 border-gold/30 border-t-maroon" />
        <span className="font-display text-xl text-maroon">वंशम</span>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: user, isLoading } = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isLoading && !user) router.push("/");
  }, [user, isLoading, router, isMounted]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  if (!isMounted || isLoading) return <Splash />;

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "व";

  return (
    <div className="relative flex min-h-screen w-full bg-background">
      <SacredBg fixed />

      {/* desktop scroll sidebar — hangs from the top, only as tall as its content */}
      <aside className="sticky top-0 z-20 hidden self-start lg:block">
        <AppSidebar />
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="बंद करें"
            className="absolute inset-0 bg-[#1C090C]/70"
            onClick={() => setOpen(false)}
          />
          <div className="vs-rise absolute left-0 top-0 max-h-full overflow-y-auto px-5 pt-16 pb-6">
            <AppSidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gold-dark/30 bg-parchment/85 px-3 backdrop-blur-md md:px-6 lg:justify-end">
          <button
            className="flex size-10 items-center justify-center rounded-lg border border-gold-dark/40 text-maroon lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="मेनू"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className="lg:hidden">
            <VansamLogo />
          </div>
          <Link
            href="/dashboard/profile"
            className="flex size-9 items-center justify-center rounded-full border-2 border-gold bg-maroon font-display text-[#F1D58A] transition hover:scale-105"
            aria-label="मेरी प्रोफ़ाइल"
          >
            {initial}
          </Link>
        </header>
        <main key={pathname} className="vs-rise flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
