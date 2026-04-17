import Link from "next/link";

import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Sign in
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        No account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-zinc-900 underline dark:text-zinc-100"
        >
          Create one
        </Link>
      </p>
      <div className="mt-8">
        <SignInForm />
      </div>
    </div>
  );
}
