import type { NextConfig } from "next";

const normalizePath = (value?: string | null) => {
  if (!value) return "";
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

const repoName = process.env.GITHUB_REPOSITORY?.split("/")?.[1] ?? "";
const inferredBase =
  repoName && !repoName.endsWith(".github.io") ? `/${repoName}` : "";

const basePathValue = normalizePath(
  process.env.NEXT_PUBLIC_BASE_PATH || inferredBase,
);
const assetPrefixValue = normalizePath(
  process.env.NEXT_PUBLIC_ASSET_PREFIX || basePathValue,
);

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePathValue || undefined,
  assetPrefix: assetPrefixValue || undefined,
  images: {
    unoptimized: true,
  },
  typedRoutes: true,
};

export default nextConfig;
