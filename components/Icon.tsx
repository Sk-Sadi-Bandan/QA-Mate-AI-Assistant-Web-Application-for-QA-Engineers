const PATHS = {
  logo: ["M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z", "M8.5 12l2.5 2.5 4.5-5"],
  dashboard: ["M4 4h7v9H4z", "M13 4h7v5h-7z", "M13 11h7v9h-7z", "M4 15h7v5H4z"],
  check: ["M5 12.5l4.5 4.5L19 7"],
  cross: ["M6 6l12 12", "M18 6L6 18"],
  alert: ["M12 4l9 16H3z", "M12 10v4", "M12 17v.5"],
  wallet: ["M4 7h15v12H4z", "M4 7l11-3v3", "M19 11h-5v4h5", "M15.5 13h.5"],
  history: ["M3 12a9 9 0 1 0 2.6-6.4", "M3 4v5h5", "M12 8v4l3 2"],
  testCases: ["M9 4h6v3H9z", "M9 5H5v16h14V5h-4", "M8 12l1.5 1.5L12 11", "M14 13h2", "M8 17h8"],
  bug: ["M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z", "M9.5 6.5L8 4", "M14.5 6.5L16 4", "M8 12H4", "M16 12h4", "M8.5 16L5 19", "M15.5 16l3.5 3", "M12 10v9"],
  screenshot: ["M4 8V4h4", "M16 4h4v4", "M20 16v4h-4", "M8 20H4v-4", "M11 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M13.5 13.5L17 17"],
  image: ["M4 5h16v14H4z", "M9 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z", "M4 17l5-4 3 2.5 4-4.5 4 4"],
  checklist: ["M3 6l1.5 1.5L7 5", "M3 12l1.5 1.5L7 11", "M3 18l1.5 1.5L7 17", "M10 6h11", "M10 12h11", "M10 18h11"],
  execution: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M10 8.5l6 3.5-6 3.5z"],
  testData: ["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z", "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6", "M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"],
  chat: ["M4 5h16v11H10l-5 4v-4H4z", "M8 9h8", "M8 12h5"],
  trash: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13", "M10 11v5", "M14 11v5"],
  lock: ["M6 11h12v9H6z", "M9 11V8a3 3 0 0 1 6 0v3", "M12 14.5v2"],
  database: ["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z", "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6", "M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"],
  developer: ["M8 7l-5 5 5 5", "M16 7l5 5-5 5", "M14 4l-4 16"],
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "size-4" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
