"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/Shell";
import { AlertToaster } from "@/components/AlertToaster";
import { Tour } from "@/components/Tour";
import { HelpPanel } from "@/components/HelpPanel";
import { isAuthenticated, useAuth } from "@/store/auth";
import { hydrateLang } from "@/store/i18n";
import { useDemo } from "@/store/demo";
import { startMarketStream, stopMarketStream } from "@/lib/ws";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrate = useAuth((s) => s.hydrate);
  const maybeAutoStart = useDemo((s) => s.maybeAutoStart);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    hydrate();
    hydrateLang();
    startMarketStream();
    maybeAutoStart();
    setReady(true);
    return () => stopMarketStream();
  }, [hydrate, router, maybeAutoStart]);

  if (!ready) {
    return <div className="min-h-screen bg-void-950 grid place-items-center text-void-400 mono text-sm">Loading…</div>;
  }
  return (
    <Shell>
      {children}
      <AlertToaster />
      <HelpPanel />
      <Tour />
    </Shell>
  );
}
