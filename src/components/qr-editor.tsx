"use client";

import type {
  CornerDotType,
  CornerSquareType,
  DotType,
  ErrorCorrectionLevel,
  GradientType,
  Options,
} from "qr-code-styling";
import QRCodeStyling from "qr-code-styling";
import { useCallback, useEffect, useRef, useState } from "react";

const DOT_TYPES: DotType[] = [
  "square",
  "dots",
  "rounded",
  "extra-rounded",
  "classy",
  "classy-rounded",
];
const CORNER_SQUARE_TYPES: CornerSquareType[] = [
  "square",
  "dot",
  "extra-rounded",
];
const CORNER_DOT_TYPES: CornerDotType[] = ["dot", "square"];
const GRADIENT_TYPES: GradientType[] = ["linear", "radial"];

function styleSnapshot(options: Options): Record<string, unknown> {
  const clone = { ...options } as Record<string, unknown>;
  delete clone.data;
  delete clone.image;
  delete clone.nodeCanvas;
  delete clone.jsdom;
  return JSON.parse(JSON.stringify(clone)) as Record<string, unknown>;
}

export function QrEditor({ onSaved }: { onSaved: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  const [payload, setPayload] = useState("https://example.com");
  const [size, setSize] = useState(280);
  const [ecc, setEcc] = useState<ErrorCorrectionLevel>("Q");
  const [dotType, setDotType] = useState<DotType>("rounded");
  const [dotColor, setDotColor] = useState("#111827");
  const [cornerSquareType, setCornerSquareType] =
    useState<CornerSquareType>("extra-rounded");
  const [cornerSquareColor, setCornerSquareColor] = useState("#111827");
  const [cornerDotType, setCornerDotType] = useState<CornerDotType>("dot");
  const [cornerDotColor, setCornerDotColor] = useState("#111827");
  const [useGradient, setUseGradient] = useState(false);
  const [gradientType, setGradientType] = useState<GradientType>("linear");
  const [gradientStart, setGradientStart] = useState("#111827");
  const [gradientEnd, setGradientEnd] = useState("#7c3aed");
  const [gradientRotation, setGradientRotation] = useState(0);
  const [logoDataUrl, setLogoDataUrl] = useState<string | undefined>(undefined);
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(0.35);
  const [hideDotsBehindLogo, setHideDotsBehindLogo] = useState(true);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const buildOptions = useCallback((): Options => {
    const moduleGradient = useGradient
      ? {
          type: gradientType,
          rotation: (gradientRotation * Math.PI) / 180,
          colorStops: [
            { offset: 0, color: gradientStart },
            { offset: 1, color: gradientEnd },
          ],
        }
      : undefined;

    return {
      type: "canvas",
      width: size,
      height: size,
      data: payload,
      margin: 8,
      qrOptions: {
        errorCorrectionLevel: ecc,
        typeNumber: 0,
      },
      dotsOptions: {
        type: dotType,
        color: useGradient ? undefined : dotColor,
        gradient: moduleGradient,
      },
      cornersSquareOptions: {
        type: cornerSquareType,
        color: useGradient ? undefined : cornerSquareColor,
        gradient: moduleGradient,
      },
      cornersDotOptions: {
        type: cornerDotType,
        color: useGradient ? undefined : cornerDotColor,
        gradient: moduleGradient,
      },
      backgroundOptions: {
        color: bgColor,
      },
      image: logoDataUrl,
      imageOptions: {
        imageSize: logoSize,
        hideBackgroundDots: hideDotsBehindLogo,
        margin: 4,
      },
    };
  }, [
    payload,
    size,
    ecc,
    dotType,
    dotColor,
    cornerSquareType,
    cornerSquareColor,
    cornerDotType,
    cornerDotColor,
    useGradient,
    gradientType,
    gradientStart,
    gradientEnd,
    gradientRotation,
    logoDataUrl,
    logoSize,
    hideDotsBehindLogo,
    bgColor,
  ]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = "";
    const qr = new QRCodeStyling(buildOptions());
    qr.append(el);
    qrRef.current = qr;
  }, [buildOptions]);

  const handleDownload = () => {
    qrRef.current?.download({
      name: "qr-code",
      extension: "png",
    });
  };

  const handleSave = async () => {
    const qr = qrRef.current;
    if (!qr) return;
    setSaving(true);
    setMessage(null);
    try {
      const raw = await qr.getRawData("png");
      if (!raw || !(raw instanceof Blob)) {
        setMessage("Could not render PNG.");
        return;
      }
      const imageBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(raw);
      });

      const options = buildOptions();
      const res = await fetch("/api/qr/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: options.data ?? payload,
          style: styleSnapshot(options),
          imageBase64,
        }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setMessage(err.error ?? "Save failed");
        return;
      }

      setMessage("Saved — kept for 30 days.");
      onSaved();
    } catch {
      setMessage("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = async (file: File | null) => {
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      setMessage("Logo file must be an image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage("Logo file is too large (max 2MB).");
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    setLogoDataUrl(dataUrl);
    setLogoFileName(file.name);
    setMessage(null);
  };

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Editor
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Customize the code, then save to your account.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="space-y-4">
          <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Content (URL or text)
            <textarea
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              rows={3}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Size (px)
              <input
                type="number"
                min={160}
                max={512}
                step={8}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={size}
                onChange={(e) => setSize(Number(e.target.value) || 280)}
              />
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Error correction
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={ecc}
                onChange={(e) => setEcc(e.target.value as ErrorCorrectionLevel)}
              >
                <option value="L">L — low</option>
                <option value="M">M — medium</option>
                <option value="Q">Q — quartile</option>
                <option value="H">H — high</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Dot style
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={dotType}
                onChange={(e) => setDotType(e.target.value as DotType)}
              >
                {DOT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Module color
              <input
                type="color"
                className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                value={dotColor}
                onChange={(e) => setDotColor(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Corner square style
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={cornerSquareType}
                onChange={(e) =>
                  setCornerSquareType(e.target.value as CornerSquareType)
                }
              >
                {CORNER_SQUARE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Corner square color
              <input
                type="color"
                className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                value={cornerSquareColor}
                onChange={(e) => setCornerSquareColor(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Corner dot style
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={cornerDotType}
                onChange={(e) => setCornerDotType(e.target.value as CornerDotType)}
              >
                {CORNER_DOT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Corner dot color
              <input
                type="color"
                className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                value={cornerDotColor}
                onChange={(e) => setCornerDotColor(e.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:col-span-2">
              <input
                type="checkbox"
                checked={useGradient}
                onChange={(e) => setUseGradient(e.target.checked)}
              />
              Use gradient for modules and corners
            </label>
            {useGradient ? (
              <>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Gradient type
                  <select
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                    value={gradientType}
                    onChange={(e) =>
                      setGradientType(e.target.value as GradientType)
                    }
                  >
                    {GRADIENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Gradient angle ({gradientRotation}deg)
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={5}
                    className="mt-2 w-full"
                    value={gradientRotation}
                    onChange={(e) => setGradientRotation(Number(e.target.value))}
                  />
                </label>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Gradient start
                  <input
                    type="color"
                    className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                    value={gradientStart}
                    onChange={(e) => setGradientStart(e.target.value)}
                  />
                </label>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Gradient end
                  <input
                    type="color"
                    className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                    value={gradientEnd}
                    onChange={(e) => setGradientEnd(e.target.value)}
                  />
                </label>
              </>
            ) : null}
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:col-span-2">
              Background
              <input
                type="color"
                className="mt-1 h-10 w-full max-w-[120px] cursor-pointer rounded-lg border border-zinc-300 bg-white dark:border-zinc-600"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:col-span-2">
              Center logo
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800">
                  <span>{logoDataUrl ? "Change logo image" : "Add logo image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      void handleLogoChange(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {logoFileName ?? "No file selected"}
                </span>
              </div>
            </label>
            {logoDataUrl ? (
              <>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Logo size ({Math.round(logoSize * 100)}%)
                  <input
                    type="range"
                    min={0.1}
                    max={0.5}
                    step={0.05}
                    className="mt-2 w-full"
                    value={logoSize}
                    onChange={(e) => setLogoSize(Number(e.target.value))}
                  />
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  <input
                    type="checkbox"
                    checked={hideDotsBehindLogo}
                    onChange={(e) => setHideDotsBehindLogo(e.target.checked)}
                  />
                  Hide dots behind logo
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    onClick={() => {
                      setLogoDataUrl(undefined);
                      setLogoFileName(null);
                    }}
                  >
                    Remove logo
                  </button>
                </div>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? "Saving…" : "Save to cloud"}
            </button>
            <button
              type="button"
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
              onClick={handleDownload}
            >
              Download PNG
            </button>
          </div>
          {message ? (
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              {message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col items-center gap-2">
          <div
            ref={containerRef}
            className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>
    </section>
  );
}
