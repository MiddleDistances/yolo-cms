import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid incorrect workspace-root inference when multiple lockfiles exist on disk.
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
