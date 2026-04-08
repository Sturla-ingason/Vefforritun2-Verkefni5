import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['@strapi/blocks-react-renderer'],
};

export default nextConfig;
