import { fail, readBody } from "@/lib/ai-api";
import { checklistExportSchema } from "@/lib/checklist";
import { checklistToCsv, checklistToXlsx } from "@/lib/export";

export async function POST(request: Request) {
  const body = await readBody(request, checklistExportSchema);
  if (body instanceof Response) return fail("There are no valid checklist items to export.", 400);

  const { format, items } = body;
  const file = format === "xlsx" ? await checklistToXlsx(items) : checklistToCsv(items);
  const type =
    format === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "text/csv; charset=utf-8";

  return new Response(file, {
    headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="checklist.${format}"` },
  });
}
