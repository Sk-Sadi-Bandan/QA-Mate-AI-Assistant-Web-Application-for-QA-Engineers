import Link from "next/link";

const UPCOMING = [
  "Bug Report Writer",
  "Screenshot Analyzer",
  "Image Tools",
  "Checklist Generator",
  "Test Execution",
  "Test Data Generator",
  "QA Chat",
];

export default function Sidebar() {
  return (
    <aside className="shrink-0 bg-slate-900 p-4 text-slate-300 md:w-60">
      <p className="mb-4 text-xl font-bold text-white md:mb-8">QA Mate</p>
      <nav className="text-sm">
        <Link href="/test-cases" className="block rounded-lg bg-slate-800 px-3 py-2 font-medium text-white">
          Test Case Generator
        </Link>
        <ul className="hidden md:block">
          {UPCOMING.map((name) => (
            <li key={name} className="flex items-center justify-between px-3 py-2 text-slate-500">
              {name}
              <span className="text-[10px] uppercase">soon</span>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
