import { readBody } from "@/lib/ai-api";
import { tableToCsv, tableToXlsx } from "@/lib/export";
import { tableExportSchema } from "@/lib/test-data";

export async function POST(request: Request) {
  const body = await readBody(request, tableExportSchema);
  if (body instanceof Response) return body;

  const { format, columns, rows } = body;
  const file = format === "xlsx" ? await tableToXlsx("Test Data", columns, rows) : tableToCsv(columns, rows);
  const type =
    format === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "text/csv; charset=utf-8";

  return new Response(file, {
    headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="test-data.${format}"` },
  });
}
