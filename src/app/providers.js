// =============================================================
// NextAuth SessionProvider wrapper (Client Component)
// Required to use useSession() in child components
// =============================================================

"use client";

import { SessionProvider } from "next-auth/react";

export function Providers({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}
