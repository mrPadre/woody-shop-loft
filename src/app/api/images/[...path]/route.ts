import { NextRequest, NextResponse } from "next/server";
import { minio, bucket, ensureBucket } from "@/shared/lib/minio";

type Params = { params: Promise<{ path: string[] }> };

/**
 * Same-origin image proxy — browsers never talk to MinIO directly
 * (FIPS MinIO + Docker-internal hostname).
 */
export async function GET(_req: NextRequest, { params }: Params) {
  const { path } = await params;
  const objectName = path.join("/");
  if (!objectName || objectName.includes("..")) {
    return new NextResponse("Bad request", { status: 400 });
  }

  try {
    await ensureBucket();
    const stream = await minio.getObject(bucket, objectName);
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      stream.on("data", (c: Buffer) => chunks.push(c));
      stream.on("end", () => resolve());
      stream.on("error", reject);
    });
    const body = Buffer.concat(chunks);
    return new NextResponse(body, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
