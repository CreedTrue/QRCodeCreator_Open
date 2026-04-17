"use client";

import { useCallback, useEffect, useState } from "react";

type Item = {
  id: string;
  payload: string;
  imageUrl: string;
  createdAt: string;
  expiresAt: string;
};

function daysLeft(iso: string) {
  const end = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((end - now) / (24 * 60 * 60 * 1000)));
}

export function QrGallery({ refreshKey }: { refreshKey: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/qr", { credentials: "include" });
      if (!res.ok) {
        setError("Could not load saved codes.");
        return;
      }
      const data = (await res.json()) as { items: Item[] };
      setItems(data.items);
    } catch {
      setError("Could not load saved codes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  if (loading) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600 dark:text-red-400">{error}</p>;
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        No saved QR codes yet. Create one in the editor and click &quot;Save to
        cloud&quot;.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          <a
            href={item.imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-zinc-50 p-4 dark:bg-zinc-950"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- remote Blob URL */}
            <img
              src={item.imageUrl}
              alt=""
              className="mx-auto max-h-40 w-auto object-contain"
            />
          </a>
          <div className="space-y-1 p-3 text-xs text-zinc-600 dark:text-zinc-400">
            <p className="line-clamp-2 font-medium text-zinc-900 dark:text-zinc-100">
              {item.payload}
            </p>
            <p>
              Expires in ~{daysLeft(item.expiresAt)} day
              {daysLeft(item.expiresAt) === 1 ? "" : "s"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
