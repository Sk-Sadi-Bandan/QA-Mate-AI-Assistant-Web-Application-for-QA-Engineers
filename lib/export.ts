import ExcelJS from "exceljs";
import type { ChecklistItem } from "./checklist";
import { countRun, type Run } from "./run";
import type { TestCase } from "./testcase";

type Column = { header: string; key: string; width: number };
type Row = Record<string, string | number>;

const STATUS_LIST = '"Pass,Fail,Blocked,Not Run"';

const COLUMNS: Column[] = [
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

const toRow = (testCase: TestCase): Row => ({ ...testCase, actualResult: "", status: "" });

const CHECKLIST_COLUMNS: Column[] = [
  { header: "ID", key: "id", width: 12 },
  { header: "Section", key: "section", width: 26 },
  { header: "Check", key: "check", width: 70 },
  { header: "Priority", key: "priority", width: 10 },
  { header: "Status", key: "status", width: 12 },
  { header: "Notes", key: "notes", width: 36 },
];

const toChecklistRow = (item: ChecklistItem): Row => ({ ...item, status: "", notes: "" });

const RESULT_COLUMNS: Column[] = [
  { header: "ID", key: "id", width: 12 },
  { header: "Group", key: "group", width: 18 },
  { header: "Title", key: "title", width: 40 },
  { header: "Details", key: "details", width: 48 },
  { header: "Expected Result", key: "expected", width: 36 },
  { header: "Priority", key: "priority", width: 10 },
  { header: "Status", key: "status", width: 12 },
  { header: "Actual Result / Notes", key: "note", width: 40 },
];

function addSheet(workbook: ExcelJS.Workbook, name: string, columns: Column[], rows: Row[]) {
  const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = columns;
  rows.forEach((row) => sheet.addRow(row));

  const hasStatus = columns.some((column) => column.key === "status");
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
    if (rowNumber > 1 && hasStatus) {
      row.getCell("status").dataValidation = { type: "list", allowBlank: true, formulae: [STATUS_LIST] };
    }
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
  return sheet;
}

const write = (workbook: ExcelJS.Workbook) => workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>;

/** Excel jate kono cell ke formula hisebe run na kore */
function csvCell(value: string): string {
  const isNegativeNumber = /^-\d+(\.\d+)?$/.test(value);
  const safe = /^[=+\-@\t\r]/.test(value) && !isNegativeNumber ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function csv(columns: Column[], rows: Row[]): string {
  const lines = [
    columns.map((column) => csvCell(column.header)),
    ...rows.map((row) => columns.map((column) => csvCell(String(row[column.key] ?? "")))),
  ];
  // BOM dile Excel e Bangla lekha thik moto dekhay
  return "\uFEFF" + lines.map((line) => line.join(",")).join("\r\n");
}

export function toXlsx(testCases: TestCase[]) {
  const workbook = new ExcelJS.Workbook();
  addSheet(workbook, "Test Cases", COLUMNS, testCases.map(toRow));
  return write(workbook);
}

export const toCsv = (testCases: TestCase[]) => csv(COLUMNS, testCases.map(toRow));

export function checklistToXlsx(items: ChecklistItem[]) {
  const workbook = new ExcelJS.Workbook();
  addSheet(workbook, "Checklist", CHECKLIST_COLUMNS, items.map(toChecklistRow));
  return write(workbook);
}

export const checklistToCsv = (items: ChecklistItem[]) => csv(CHECKLIST_COLUMNS, items.map(toChecklistRow));

// column er naam jai hok, cell er key index diye
const toTable = (headers: string[], rows: string[][]) => ({
  columns: headers.map((header, i) => ({ header, key: `c${i}`, width: header === "ID" ? 8 : 28 })),
  rows: rows.map((row) => Object.fromEntries(row.map((value, i) => [`c${i}`, value]))),
});

export function tableToXlsx(name: string, headers: string[], rows: string[][]) {
  const table = toTable(headers, rows);
  const workbook = new ExcelJS.Workbook();
  addSheet(workbook, name, table.columns, table.rows);
  return write(workbook);
}

export function tableToCsv(headers: string[], rows: string[][]) {
  const table = toTable(headers, rows);
  return csv(table.columns, table.rows);
}

const STATUS_COLORS: Record<string, string> = { Pass: "FFDCFCE7", Fail: "FFFEE2E2", Blocked: "FFFEF3C7" };

export function runToXlsx(run: Run) {
  const c = countRun(run.items);
  const workbook = new ExcelJS.Workbook();
  addSheet(
    workbook,
    "Summary",
    [
      { header: "Field", key: "field", width: 20 },
      { header: "Value", key: "value", width: 90 },
    ],
    (
      [
        ["Test run", run.name],
        ["Date", run.startedAt.slice(0, 10)],
        ["Build", run.build],
        ["Environment", run.environment],
        ["Tester", run.tester],
        ["Total", c.total],
        ["Passed", c.pass],
        ["Failed", c.fail],
        ["Blocked", c.blocked],
        ["Not Run", c.notRun],
        ["Executed", `${c.progress}%`],
        ["Pass rate", `${c.passRate}% of executed`],
        ["Summary", run.summary],
      ] as const
    ).map(([field, value]) => ({ field, value })),
  );

  const results = addSheet(workbook, "Results", RESULT_COLUMNS, run.items);
  run.items.forEach((item, index) => {
    const color = STATUS_COLORS[item.status];
    if (color) {
      results.getRow(index + 2).getCell("status").fill = { type: "pattern", pattern: "solid", fgColor: { argb: color } };
    }
  });
  return write(workbook);
}
