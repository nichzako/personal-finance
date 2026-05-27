// =============================================================
// NextAuth Middleware
// Protects all routes under /dashboard, /income, /debts
// Redirects unauthenticated users to /login
// =============================================================

export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/dashboard/:path*", "/income/:path*", "/debts/:path*"],
};
