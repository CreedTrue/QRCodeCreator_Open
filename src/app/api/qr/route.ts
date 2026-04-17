import { and, desc, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { qrAsset } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(qrAsset)
    .where(
      and(
        eq(qrAsset.userId, session.user.id),
        gt(qrAsset.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(qrAsset.createdAt));

  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id,
      payload: r.payload,
      imageUrl: `/api/qr/${r.id}/image`,
      createdAt: r.createdAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
    })),
  });
}
