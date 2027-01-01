import type { IconName } from "@/components/Icon";

export const MODULES = {
  dashboard: { name: "Dashboard", icon: "dashboard", href: "/dashboard" },
  testCases: { name: "Test Case Generator", icon: "testCases", href: "/test-cases" },
  bugReport: { name: "Bug Report Writer", icon: "bug", href: "/bug-report" },
  screenshot: { name: "Screenshot Analyzer", icon: "screenshot", href: "/screenshot-analyzer" },
  imageTools: { name: "Image Tools", icon: "image", href: "/image-tools" },
  checklist: { name: "Checklist Generator", icon: "checklist", href: "/checklist" },
  execution: { name: "Test Execution", icon: "execution", href: "/execution" },
  testData: { name: "Test Data Generator", icon: "testData", href: "/test-data" },
  chat: { name: "QA Chat", icon: "chat", href: "/chat" },
  history: { name: "History", icon: "history", href: "/history" },
} satisfies Record<string, { name: string; icon: IconName; href: string }>;
