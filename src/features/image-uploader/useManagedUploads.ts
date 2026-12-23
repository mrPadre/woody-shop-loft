"use client";

import { useCallback, useEffect, useRef } from "react";
import { deleteObject, type MediaValue } from "./mediaClient";

/**
 * Tracks MinIO keys the form has uploaded this session and guarantees
 * they are deleted if the user never commits them (unmount / refresh).
 * Keys included in a successful save are marked committed and survive.
 */
export function useManagedUploads() {
  const live = useRef(new Set<string>());
  const committed = useRef(new Set<string>());

  const track = useCallback((objectName: string | undefined) => {
    if (objectName) live.current.add(objectName);
  }, []);

  const untrack = useCallback((objectName: string | undefined) => {
    if (objectName) live.current.delete(objectName);
  }, []);

  const markCommitted = useCallback((objectNames: (string | undefined)[]) => {
    for (const name of objectNames) {
      if (!name) continue;
      committed.current.add(name);
      live.current.delete(name);
    }
  }, []);

  /** Delete a managed object and drop it from tracking. */
  const release = useCallback(async (objectName: string | undefined) => {
    if (!objectName) return;
    live.current.delete(objectName);
    await deleteObject(objectName);
  }, []);

  /** Replace: delete previous managed object after the new one is in place. */
  const replace = useCallback(
    async (prev: MediaValue | null | undefined, next: MediaValue | null | undefined) => {
      const prevName = prev?.objectName ?? objectNameFromSrcSafe(prev?.src);
      const nextName = next?.objectName ?? objectNameFromSrcSafe(next?.src);
      if (prevName && prevName !== nextName) {
        await deleteObject(prevName);
        live.current.delete(prevName);
      }
      if (nextName) live.current.add(nextName);
    },
    [],
  );

  const releaseUnused = useCallback(async () => {
    const orphans = [...live.current].filter((n) => !committed.current.has(n));
    live.current.clear();
    if (orphans.length) await Promise.allSettled(orphans.map((n) => deleteObject(n)));
  }, []);

  useEffect(() => {
    const onUnload = () => {
      // keepalive fetch works during pagehide
      for (const name of live.current) {
        if (committed.current.has(name)) continue;
        void fetch("/api/admin/media", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectName: name }),
          keepalive: true,
        });
      }
      live.current.clear();
    };
    window.addEventListener("pagehide", onUnload);
    return () => {
      window.removeEventListener("pagehide", onUnload);
      // React unmount (navigating away inside SPA) — fire-and-forget orphans
      void (async () => {
        const orphans = [...live.current].filter((n) => !committed.current.has(n));
        if (!orphans.length) return;
        live.current.clear();
        await Promise.allSettled(orphans.map((n) => deleteObject(n)));
      })();
    };
  }, []);

  return { track, untrack, markCommitted, release, replace, releaseUnused };
}

function objectNameFromSrcSafe(src?: string): string | null {
  if (!src) return null;
  const marker = "/api/images/";
  const idx = src.indexOf(marker);
  if (idx === -1) return null;
  const name = src.slice(idx + marker.length).split("?")[0];
  return name && !name.includes("..") ? name : null;
}
