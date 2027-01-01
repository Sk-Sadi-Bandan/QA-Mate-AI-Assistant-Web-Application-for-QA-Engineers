import type { Metadata } from "next";
import { AccessProvider, GuestGate } from "@/components/Access";
import ConfirmDialog from "@/components/ConfirmDialog";
import Sidebar from "@/components/Sidebar";
import { SyncGate } from "@/components/Sync";
import { LimitDialog } from "@/components/Usage";
import "./globals.css";

export const metadata: Metadata = { title: "QA Mate", description: "AI helper for manual QA testers" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col md:flex-row">
        <AccessProvider>
          <Sidebar />
          <main className="min-w-0 flex-1 p-4 md:p-8">
            <GuestGate>
              <SyncGate>{children}</SyncGate>
            </GuestGate>
          </main>
          <LimitDialog />
        </AccessProvider>
        <ConfirmDialog />
      </body>
    </html>
  );
}
