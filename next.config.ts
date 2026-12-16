import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export", // fully static site, served from Cloudflare's edge
  images: { unoptimized: true }, // images are pre-optimised webp/png
  trailingSlash: true,
};

export default nextConfig;
