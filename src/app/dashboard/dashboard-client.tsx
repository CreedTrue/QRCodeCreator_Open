"use client";

import { useState } from "react";

import { QrEditor } from "@/components/qr-editor";
import { QrGallery } from "@/components/qr-gallery";

export function DashboardClient({ userName }: { userName: string }) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Signed in as {userName}. Saved codes are removed automatically after 30
          days.
        </p>
      </div>

      <QrEditor onSaved={() => setRefreshKey((k) => k + 1)} />

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Your QR codes
        </h2>
        <div className="mt-4">
          <QrGallery refreshKey={refreshKey} />
        </div>
      </section>
    </div>
  );
}
