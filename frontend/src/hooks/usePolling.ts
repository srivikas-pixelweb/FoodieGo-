"use client";

import { useEffect, useRef } from "react";

export const notifyDataChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("foodiego:data-change"));
  }
};

export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  enabled = true
) {
  const callbackRef = useRef(callback);
  const inFlightRef = useRef(false);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const run = async () => {
      if (document.visibilityState === "hidden" || inFlightRef.current) return;

      inFlightRef.current = true;
      try {
        await callbackRef.current();
      } finally {
        inFlightRef.current = false;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") void run();
    };

    const handleDataChange = () => void run();

    void run();
    const timer = window.setInterval(() => void run(), intervalMs);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("foodiego:data-change", handleDataChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("foodiego:data-change", handleDataChange);
    };
  }, [enabled, intervalMs]);
}
