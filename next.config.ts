import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  cacheComponents: false,
  partialPrefetching: false,
  basePath: '/bookmark-manager',
  assetPrefix: '/bookmark-manager/',
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  allowedDevOrigins: [process.env.LOCAL_IP ?? ""],
};

export default nextConfig;
