import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@booking/ui", "@booking/types"],
};

export default nextConfig;
