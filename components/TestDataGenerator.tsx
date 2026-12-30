"use client";

import { useState } from "react";
import DummyData from "@/components/DummyData";
import FieldData from "@/components/FieldData";
import ModuleHeader from "@/components/ModuleHeader";

const TABS = [
  { id: "field", label: "Field Test Data (AI)" },
  { id: "bulk", label: "Bulk Dummy Data" },
] as const;

export default function TestDataGenerator() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("field");

  return (
    <div className="space-y-6">
      <ModuleHeader id="testData" description="Get valid, invalid and boundary values for a field, or create many dummy records." />

      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? "button-primary" : "button"} onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {/* hidden rakha hoy jate tab bodlale lekha na haray */}
      <div hidden={tab !== "field"}>
        <FieldData />
      </div>
      <div hidden={tab !== "bulk"}>
        <DummyData />
      </div>
    </div>
  );
}
