import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["exceljs"],
  turbopack: { root: __dirname },
};

export default nextConfig;
