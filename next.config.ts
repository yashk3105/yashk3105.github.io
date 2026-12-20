import { execSync } from "node:child_process";
import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (or any static host).
 * Set NEXT_PUBLIC_BASE_PATH="/repo-name" when deploying to a project page
 * (https://<user>.github.io/<repo>). Leave it empty for a user page or a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

let commit = "local";
try { commit = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { /* built outside git */ }

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_ID: commit,
    NEXT_PUBLIC_BUILD_DATE: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" }),
  },
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
