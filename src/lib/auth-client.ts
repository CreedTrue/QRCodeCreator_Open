import { createAuthClient } from "better-auth/react";

/** Same-origin API routes; set NEXT_PUBLIC_APP_URL if the app is served from a different public URL than the server sees. */
export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
});
