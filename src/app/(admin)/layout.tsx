import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import "../(site)/globals.css";

export const metadata: Metadata = {
  title: "Sign-ups | D.NIS Dance Studio",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-svh bg-ground">{children}</body>
    </html>
  );
}
