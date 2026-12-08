import type { NextConfig } from "next";

// GitHub Pages build: the workflow sets PAGES_BASE_PATH (e.g. "/gigitest"). Pages is static
// hosting, so the site is exported as plain files under that sub-path. Cache Components and
// Partial Prefetching are not supported by static export, so they stay on for normal builds only.
const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig =
  pagesBasePath !== undefined
    ? {
        output: "export",
        basePath: pagesBasePath,
        trailingSlash: true,
        images: { unoptimized: true },
        // next/image does not add basePath to src; lib/catalog.ts prefixes media URLs with this
        env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath },
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      };

export default nextConfig;
