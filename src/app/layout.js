// =============================================================
// Root Layout — wraps entire application
// Includes fonts, metadata, and SessionProvider for auth
// =============================================================

import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "Personal Finance — จัดการการเงินส่วนบุคคล",
  description:
    "ระบบจัดการการเงินส่วนบุคคล วิเคราะห์รายได้ หนี้สิน และสุขภาพทางการเงิน",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
