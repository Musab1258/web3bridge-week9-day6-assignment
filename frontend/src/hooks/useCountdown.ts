import { useState, useEffect, useRef } from "react";

interface CountdownResult {
  seconds: number;           // raw remaining seconds
  formatted: string | null;  // "11h 22m 05s" or null when elapsed
  isExpired: boolean;
}

/**
 * Live countdown from a given Unix timestamp.
 * Returns null / isExpired=true when the timestamp is 0 or in the past.
 * Ticks every second independently — multiple instances don't interfere.
 */
export function useCountdown(targetUnixTs: number): CountdownResult {
  const calc = (): number => {
    if (!targetUnixTs) return 0;
    const diff = targetUnixTs - Math.floor(Date.now() / 1000);
    return Math.max(0, diff);
  };

  const [seconds, setSeconds] = useState<number>(calc);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset whenever targetUnixTs changes (new user, new request etc.)
  useEffect(() => {
    setSeconds(calc());
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!targetUnixTs) return;

    intervalRef.current = setInterval(() => {
      const remaining = calc();
      setSeconds(remaining);
      if (remaining === 0 && intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [targetUnixTs]); // eslint-disable-line react-hooks/exhaustive-deps

  const formatted: string | null = seconds > 0 ? formatSeconds(seconds) : null;

  return { seconds, formatted, isExpired: seconds === 0 };
}

function formatSeconds(total: number): string {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0 || h > 0) parts.push(`${m}m`);
  parts.push(`${String(s).padStart(2, "0")}s`);
  return parts.join(" ");
}
