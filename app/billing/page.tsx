import type { Metadata } from "next";
import Billing from "@/components/Billing";
import { settings } from "@/lib/billing";
import { sandbox } from "@/lib/sslcommerz";

export const metadata: Metadata = { title: "Billing | QA Mate" };
// .env er daam ar limit build er somoy na, request er somoy pora hoy
export const dynamic = "force-dynamic";

export default function BillingPage() {
  return <Billing {...settings()} sandbox={sandbox()} />;
}
