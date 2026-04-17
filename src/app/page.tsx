import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Custom QR codes
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Design standout QR codes in minutes
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        Create beautiful QR codes for links, menus, events, products,
        and campaigns. Customize colors, dot styles, size, and error correction,
        then download instantly or save to your dashboard.
      </p>
      <div className="mt-8 grid gap-3 text-sm text-zinc-700 dark:text-zinc-300 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          Live visual editor with instant preview
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          Export high-quality PNG QR codes
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          Save and manage your QR code history
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          Automatic cleanup after 30 days
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <figure className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <Image
            src="/qr-code.png"
            alt="Blue styled QR code example"
            width={280}
            height={280}
            className="mx-auto h-auto w-full max-w-[280px] rounded-lg"
          />
          <figcaption className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Blue custom style with rounded modules and corners.
          </figcaption>
        </figure>
        <figure className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <Image
            src="/qr-code2.png"
            alt="Red QR code with custom background and center logo"
            width={280}
            height={280}
            className="mx-auto h-auto w-full max-w-[280px] rounded-lg"
          />
          <figcaption className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Background color changed with a custom center logo.
          </figcaption>
        </figure>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/sign-up"
          className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Get started
        </Link>
        <Link
          href="/dashboard"
          className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Open dashboard
        </Link>
      </div>
    </main>
  );
}
