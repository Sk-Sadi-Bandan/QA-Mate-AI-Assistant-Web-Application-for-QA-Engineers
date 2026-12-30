import { fail, readBody } from "@/lib/ai-api";
import { runToXlsx } from "@/lib/export";
import { summaryRequestSchema } from "@/lib/run";

export async function POST(request: Request) {
  const body = await readBody(request, summaryRequestSchema);
  if (body instanceof Response) return fail("There is no valid test run to export.", 400);

  return new Response(await runToXlsx(body.run), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="test-report.xlsx"',
    },
  });
}
