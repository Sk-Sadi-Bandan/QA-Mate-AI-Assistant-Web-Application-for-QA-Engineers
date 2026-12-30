import { toCsv, toXlsx } from "@/lib/export";
import { exportSchema } from "@/lib/testcase";

export async function POST(request: Request) {
  const body = exportSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "There are no valid test cases to export." }, { status: 400 });
  }

  const { format, testCases } = body.data;
  const file = format === "xlsx" ? await toXlsx(testCases) : toCsv(testCases);
  const type =
    format === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "text/csv; charset=utf-8";

  return new Response(file, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="test-cases.${format}"`,
    },
  });
}
