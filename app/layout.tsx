import type { Metadata } from "next";
import ConfirmDialog from "@/components/ConfirmDialog";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = { title: "QA Mate", description: "AI helper for manual QA testers" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
        <ConfirmDialog />
      </body>
    </html>
  );
}
