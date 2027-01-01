"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockButton } from "@/components/Access";
import Icon from "@/components/Icon";
import { SyncStatus } from "@/components/Sync";
import { UsageLink } from "@/components/Usage";
import { MODULES } from "@/lib/modules";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-w-0 shrink-0 print:hidden flex-col bg-slate-900 p-4 text-slate-300 md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto">
      <p className="mb-4 flex items-center gap-2 text-xl font-bold text-white md:mb-8">
        <span className="rounded-lg bg-indigo-600 p-1.5">
          <Icon name="logo" className="size-5" />
        </span>
        QA Mate
      </p>

      <nav className="text-sm">
        {/* mobile e pashapashi scroll, jate menu puro screen na niye ney */}
        <ul className="flex gap-1 overflow-x-auto md:block">
          {Object.values(MODULES).map(({ name, icon, href }) => (
            <li key={name}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 ${pathname === href ? "bg-slate-800 font-medium text-white" : "hover:bg-slate-800/60"}`}
              >
                <Icon name={icon} />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-4 md:mt-auto">
        <UsageLink />
        <SyncStatus />
        <LockButton />
        <p className="mt-2 flex items-center justify-center gap-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
          <Icon name="developer" />
          Developed by Sheikh Sadi Bandan
        </p>
      </div>
    </aside>
  );
}
