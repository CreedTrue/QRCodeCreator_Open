import { del, put } from "@vercel/blob";
import { headers } from "next/headers";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { qrAsset } from "@/db/schema";
import {
  MAX_QR_PAYLOAD_LENGTH,
  MAX_STYLE_JSON_BYTES,
  QR_ASSET_TTL_MS,
} from "@/lib/constants";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

function safePathSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Blob storage is not configured" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { payload, style, imageBase64 } = body as Record<string, unknown>;

  if (typeof payload !== "string" || payload.length === 0) {
    return NextResponse.json({ error: "payload is required" }, { status: 400 });
  }
  if (payload.length > MAX_QR_PAYLOAD_LENGTH) {
    return NextResponse.json({ error: "payload too long" }, { status: 400 });
  }
  if (!style || typeof style !== "object" || Array.isArray(style)) {
    return NextResponse.json({ error: "style object is required" }, { status: 400 });
  }
  const styleJson = JSON.stringify(style);
  if (styleJson.length > MAX_STYLE_JSON_BYTES) {
    return NextResponse.json({ error: "style too large" }, { status: 400 });
  }
  if (typeof imageBase64 !== "string" || !imageBase64.startsWith("data:")) {
    return NextResponse.json(
      { error: "imageBase64 data URL is required" },
      { status: 400 },
    );
  }

  const comma = imageBase64.indexOf(",");
  if (comma === -1) {
    return NextResponse.json({ error: "invalid data URL" }, { status: 400 });
  }
  const base64 = imageBase64.slice(comma + 1);
  let buffer: Buffer;
  try {
    buffer = Buffer.from(base64, "base64");
  } catch {
    return NextResponse.json({ error: "invalid base64" }, { status: 400 });
  }
  if (buffer.length === 0) {
    return NextResponse.json({ error: "invalid image data" }, { status: 400 });
  }
  if (buffer.length > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "image too large" }, { status: 400 });
  }

  const id = nanoid();
  const pathname = `qr/${safePathSegment(session.user.id)}/${id}.png`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + QR_ASSET_TTL_MS);

  let blobUrl = "";
  let blobPathname = "";
  try {
    const blob = await put(pathname, buffer, {
      access: "private",
      contentType: "image/png",
      token,
    });
    blobUrl = blob.url;
    blobPathname = blob.pathname;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown blob upload error";
    console.error("Blob upload failed", { pathname, message, error: e });
    return NextResponse.json(
      {
        error: `Upload failed: ${message}`,
      },
      { status: 502 },
    );
  }

  try {
    await db.insert(qrAsset).values({
      id,
      userId: session.user.id,
      createdAt: now,
      expiresAt,
      payload,
      style: style as Record<string, unknown>,
      blobUrl,
      blobPathname,
    });
  } catch (e) {
    console.error("DB insert failed", e);
    try {
      await del(blobPathname, { token });
    } catch {
      /* best effort */
    }
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }

  return NextResponse.json({
    id,
    imageUrl: `/api/qr/${id}/image`,
    expiresAt: expiresAt.toISOString(),
  });
}
