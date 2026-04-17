import { del } from "@vercel/blob";
import { eq, lte } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { qrAsset } from "@/db/schema";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured" },
      { status: 503 },
    );
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN is not configured" },
      { status: 503 },
    );
  }

  const now = new Date();
  const expired = await db
    .select()
    .from(qrAsset)
    .where(lte(qrAsset.expiresAt, now));

  let purged = 0;
  for (const row of expired) {
    try {
      await del(row.blobPathname, { token });
    } catch (e) {
      console.error("Blob delete failed", row.blobPathname, e);
    }
    await db.delete(qrAsset).where(eq(qrAsset.id, row.id));
    purged += 1;
  }

  return NextResponse.json({ ok: true, purged });
}
