import ExcelJS from "exceljs";
import type { TestCase } from "./testcase";

const COLUMNS: { header: string; key: keyof TestCase | "actualResult" | "status"; width: number }[] = [
  { header: "Test Case ID", key: "id", width: 14 },
  { header: "Title", key: "title", width: 36 },
  { header: "Type", key: "type", width: 12 },
  { header: "Priority", key: "priority", width: 10 },
  { header: "Preconditions", key: "preconditions", width: 30 },
  { header: "Test Steps", key: "steps", width: 48 },
  { header: "Test Data", key: "testData", width: 28 },
  { header: "Expected Result", key: "expectedResult", width: 40 },
  { header: "Actual Result", key: "actualResult", width: 30 },
  { header: "Status", key: "status", width: 12 },
];

const toRow = (testCase: TestCase) => ({ ...testCase, actualResult: "", status: "" });

export async function toXlsx(testCases: TestCase[]): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Test Cases", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = COLUMNS;
  testCases.forEach((testCase) => sheet.addRow(toRow(testCase)));

  sheet.eachRow((row, rowNumber) => {
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.alignment = { vertical: "top", wrapText: true };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      if (rowNumber === 1) {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4F46E5" } };
      }
    });
    if (rowNumber > 1) {
      row.getCell("status").dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: ['"Pass,Fail,Blocked,Not Run"'],
      };
    }
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };

  return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;
}

/** Excel jate kono cell ke formula hisebe run na kore */
function csvCell(value: string): string {
  const isNegativeNumber = /^-\d+(\.\d+)?$/.test(value);
  const safe = /^[=+\-@\t\r]/.test(value) && !isNegativeNumber ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(testCases: TestCase[]): string {
  const lines = [
    COLUMNS.map((column) => csvCell(column.header)),
    ...testCases.map((testCase) => {
      const row = toRow(testCase);
      return COLUMNS.map((column) => csvCell(row[column.key]));
    }),
  ];
  // BOM dile Excel e Bangla lekha thik moto dekhay
  return "\uFEFF" + lines.map((line) => line.join(",")).join("\r\n");
}
