import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (or any static host).
 * Set NEXT_PUBLIC_BASE_PATH="/repo-name" when deploying to a project page
 * (https://<user>.github.io/<repo>). Leave it empty for a user page or a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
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
