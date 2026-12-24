"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AutoRefresh({ seconds = 5, updated }: { seconds?: number; updated: string }) {
  const router = useRouter();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    async function refresh() {
      if (document.hidden) return;
      try {
        // Check first: refreshing while the Pi is down would replace the page with a browser error.
        const res = await fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(4000) });
        setOnline(res.ok);
        if (res.ok) router.refresh();
      } catch {
        setOnline(false);
      }
    }
    const timer = setInterval(refresh, seconds * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, seconds]);

  return (
    <p className={`mb-6 text-sm ${online ? "text-muted-foreground" : "text-red-400"}`} role="status">
      {online ? `Updated ${updated}` : `Can't reach the Pi. Last updated ${updated}`}
    </p>
  );
}
