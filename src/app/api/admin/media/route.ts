import { NextRequest, NextResponse } from "next/server";
import {
  deleteMediaMany,
  extFromContentType,
  isSafeObjectName,
  mediaUrl,
  uploadMedia,
} from "@/shared/lib/minio";
import { hasAdminSession } from "@/shared/lib/auth";

export const runtime = "nodejs";

async function denyUnlessAdmin() {
  if (await hasAdminSession()) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;
const ALLOWED = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
]);

/**
 * POST /api/admin/media — multipart upload (field: file).
 * Returns { objectName, url, size, contentType }.
 * Client MUST call DELETE for objects it removes before save — that is the leak guard.
 */
export async function POST(req: NextRequest) {
  const deny = await denyUnlessAdmin();
  if (deny) return deny;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const contentType = file.type || "application/octet-stream";
  const baseType = contentType.split(";")[0].trim().toLowerCase();
  if (!ALLOWED.has(baseType) || !extFromContentType(baseType)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
  }

  const isVideo = baseType.startsWith("video/");
  const max = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) {
    return NextResponse.json(
      { error: `File too large (max ${Math.round(max / 1024 / 1024)}MB)` },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const prefix = typeof form.get("prefix") === "string" ? String(form.get("prefix")) : "media";

  try {
    const uploaded = await uploadMedia(buffer, baseType, { prefix });
    return NextResponse.json(uploaded, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 502 });
  }
}

/**
 * DELETE /api/admin/media — JSON body { objectName } or { objectNames: string[] }.
 * Idempotent: missing keys are fine. Always safe to call on UI remove/replace.
 */
export async function DELETE(req: NextRequest) {
  const deny = await denyUnlessAdmin();
  if (deny) return deny;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const raw = body as { objectName?: unknown; objectNames?: unknown };
  const names: string[] = [];
  if (typeof raw.objectName === "string") names.push(raw.objectName);
  if (Array.isArray(raw.objectNames)) {
    for (const n of raw.objectNames) if (typeof n === "string") names.push(n);
  }

  const invalid = names.filter((n) => !isSafeObjectName(n));
  if (invalid.length) {
    return NextResponse.json({ error: "Unsafe object name", invalid }, { status: 400 });
  }
  if (!names.length) {
    return NextResponse.json({ error: "No object names" }, { status: 400 });
  }

  try {
    await deleteMediaMany(names);
    return NextResponse.json({ deleted: names.length });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 502 });
  }
}
