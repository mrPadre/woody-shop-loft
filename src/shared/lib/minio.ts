import * as Minio from "minio";
import { randomUUID } from "crypto";

const globalForMinio = globalThis as unknown as { minio?: Minio.Client };

function createClient() {
  const endPoint = process.env.S3_ENDPOINT ?? "http://localhost:9012";
  const url = new URL(endPoint);
  return new Minio.Client({
    endPoint: url.hostname,
    port: Number(url.port || (url.protocol === "https:" ? 443 : 80)),
    useSSL: url.protocol === "https:",
    accessKey: process.env.S3_ACCESS_KEY ?? "minioadmin",
    secretKey: process.env.S3_SECRET_KEY ?? "minioadmin",
  });
}

export const minio = globalForMinio.minio ?? createClient();

if (process.env.NODE_ENV !== "production") globalForMinio.minio = minio;

export const bucket = process.env.S3_BUCKET ?? "woody-media";

/**
 * FIPS MinIO rejects external SigV4; this client must run on the Docker network.
 * Create bucket if missing (mc is unavailable on the server).
 */
export async function ensureBucket() {
  const exists = await minio.bucketExists(bucket).catch(() => false);
  if (!exists) {
    await minio.makeBucket(bucket, "us-east-1");
  }
  // Public read for media via app image proxy; keep bucket private if policy fails
  try {
    await minio.setBucketPolicy(
      bucket,
      JSON.stringify({
        Version: "2012-10-17",
        Statement: [
          {
            Effect: "Allow",
            Principal: { AWS: ["*"] },
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${bucket}/*`],
          },
        ],
      })
    );
  } catch {
    // policy optional — app proxies objects via /api/images
  }
}

/** Object key is always `prefix/uuid.ext` — no user-controlled path segments. */
export function makeObjectName(ext: string, prefix = "media"): string {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 8) || "bin";
  const safePrefix = prefix.replace(/[^a-z0-9/_-]/gi, "").replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
  return `${safePrefix || "media"}/${randomUUID()}.${safeExt}`;
}

export function isSafeObjectName(name: string): boolean {
  if (!name || name.length > 512) return false;
  if (name.includes("..") || name.includes("\\") || name.startsWith("/")) return false;
  return /^[a-zA-Z0-9][a-zA-Z0-9/_\-.]*$/.test(name);
}

/** Public app URL for an object (never expose MinIO host to the browser). */
export function mediaUrl(objectName: string): string {
  return `/api/images/${objectName}`;
}

/** Reverse of {@link mediaUrl} — returns null for foreign URLs. */
export function objectNameFromUrl(url: string): string | null {
  if (!url) return null;
  const cleaned = url.split("?")[0].split("#")[0];
  const marker = "/api/images/";
  const idx = cleaned.indexOf(marker);
  if (idx === -1) return null;
  const name = cleaned.slice(idx + marker.length);
  return isSafeObjectName(name) ? name : null;
}

const CONTENT_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function extFromContentType(contentType: string): string | null {
  return CONTENT_EXT[contentType.split(";")[0].trim().toLowerCase()] ?? null;
}

export type UploadedMedia = {
  objectName: string;
  url: string;
  size: number;
  contentType: string;
};

/**
 * Put a buffer into MinIO under a generated key. Caller must {@link deleteMedia}
 * the object if it ends up unused — that is the only leak path.
 */
export async function uploadMedia(
  buffer: Buffer,
  contentType: string,
  options?: { prefix?: string; ext?: string },
): Promise<UploadedMedia> {
  await ensureBucket();
  const ext = options?.ext ?? extFromContentType(contentType) ?? "bin";
  const objectName = makeObjectName(ext, options?.prefix);
  await minio.putObject(bucket, objectName, buffer, buffer.byteLength, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  return {
    objectName,
    url: mediaUrl(objectName),
    size: buffer.byteLength,
    contentType,
  };
}

/** Idempotent single delete. Missing objects are not an error. */
export async function deleteMedia(objectName: string): Promise<void> {
  if (!isSafeObjectName(objectName)) {
    throw new Error(`Unsafe object name: ${objectName}`);
  }
  await ensureBucket();
  await minio.removeObject(bucket, objectName);
}

/** Batch delete — used when replacing/clearing several images at once. */
export async function deleteMediaMany(objectNames: string[]): Promise<void> {
  const names = [...new Set(objectNames.filter(isSafeObjectName))];
  if (!names.length) return;
  await ensureBucket();
  await minio.removeObjects(bucket, names);
}

export async function mediaExists(objectName: string): Promise<boolean> {
  if (!isSafeObjectName(objectName)) return false;
  try {
    await minio.statObject(bucket, objectName);
    return true;
  } catch {
    return false;
  }
}
