"use client";

/**
 * Client-side MinIO helpers for admin uploaders.
 * Leak rule: every objectName we upload is either
 *  (a) deleted immediately when the field is cleared/replaced, or
 *  (b) returned in onSubmit payload so the product owns it.
 * Unused session uploads are released via releaseUnused() / beforeunload.
 */

export type MediaValue = {
  /** Public app URL (/api/images/…) or legacy /images/… path */
  src: string;
  alt: string;
  /** MinIO key when the object lives in the bucket */
  objectName?: string;
  width?: number;
  height?: number;
};

export type UploadResult = {
  objectName: string;
  url: string;
  size: number;
  contentType: string;
};

const API = "/api/admin/media";

/** Fast path for same-origin /api/images keys; legacy /images/ paths are not managed. */
export function objectNameFromSrc(src: string): string | null {
  if (!src) return null;
  const cleaned = src.split("?")[0].split("#")[0];
  const marker = "/api/images/";
  const idx = cleaned.indexOf(marker);
  if (idx === -1) return null;
  const name = cleaned.slice(idx + marker.length);
  return name && !name.includes("..") && !name.startsWith("/") ? name : null;
}

export async function uploadFile(
  file: File,
  opts?: { prefix?: string },
): Promise<UploadResult> {
  const form = new FormData();
  form.append("file", file);
  if (opts?.prefix) form.append("prefix", opts.prefix);

  const res = await fetch(API, { method: "POST", body: form });
  if (!res.ok) {
    const msg = await res.json().catch(() => null);
    throw new Error(msg?.error ?? `Upload failed (${res.status})`);
  }
  return res.json();
}

/** Idempotent delete — always call this when a managed image leaves the form. */
export async function deleteObject(objectName: string): Promise<void> {
  if (!objectName) return;
  const res = await fetch(API, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ objectName }),
    keepalive: true,
  });
  // 404/400 on already-gone keys is fine
  if (!res.ok && res.status !== 400 && res.status !== 404) {
    console.warn("[media] delete failed", objectName, res.status);
  }
}

export async function deleteObjects(objectNames: string[]): Promise<void> {
  const names = [...new Set(objectNames.filter(Boolean))];
  if (!names.length) return;
  const res = await fetch(API, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ objectNames: names }),
    keepalive: true,
  });
  if (!res.ok && res.status !== 400 && res.status !== 404) {
    console.warn("[media] batch delete failed", names, res.status);
  }
}

export function readImageSize(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/")) {
      resolve(null);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
