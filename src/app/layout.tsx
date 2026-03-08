import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lark Eligibility Engine",
  description: "Lender-wise Securities Eligibility & Approval Engine",
  icons: { icon: "/lark-icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">{children}</body>
    </html>
  );
}
