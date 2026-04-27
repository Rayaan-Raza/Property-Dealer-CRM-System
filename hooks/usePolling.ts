"use client";

import { useEffect, useRef, useCallback } from "react";

export function usePolling(callback: () => void, intervalMs: number = 10000) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const tick = () => savedCallback.current();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}

export function useLeadsFetcher(buildUrl: () => string) {
  const fetchLeads = useCallback(async () => {
    const res = await fetch(buildUrl());
    if (!res.ok) throw new Error("Failed to fetch leads");
    return res.json();
  }, [buildUrl]);

  return fetchLeads;
}
