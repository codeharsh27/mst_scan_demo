"use client";

import { useEffect, useState } from "react";
import { formatRelativeTime } from "@/lib/utils/format";

export function RelativeTime({ timestamp }: { timestamp: string }) {
  const [label, setLabel] = useState<string>("—");

  useEffect(() => {
    const update = () => setLabel(formatRelativeTime(timestamp));
    update();
    const timer = setInterval(update, 5000);
    return () => clearInterval(timer);
  }, [timestamp]);

  return <span suppressHydrationWarning>{label}</span>;
}
