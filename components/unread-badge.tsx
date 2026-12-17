"use client";

import { useState, useEffect } from "react";
import { getUnreadCount } from "@/app/actions/messages";

const POLL_INTERVAL = 30000;

export function UnreadBadge({
  initialCount,
  currentUserId,
}: {
  initialCount: number;
  currentUserId: string;
}) {
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    let active = true;
    async function refresh() {
      if (document.visibilityState !== "visible") return;
      try {
        const newCount = await getUnreadCount();
        if (active) setCount(newCount);
      } catch {
        // Keep the last known count if the request fails.
      }
    }

    const interval = setInterval(refresh, POLL_INTERVAL);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("conversation-read", refresh);
    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("conversation-read", refresh);
    };
  }, [currentUserId]);

  if (count <= 0) return null;

  return (
    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-error text-text-inverse text-[10px] font-bold px-1">
      {count > 99 ? "99+" : count}
    </span>
  );
}
