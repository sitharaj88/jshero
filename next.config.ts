import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [
      // /learn on its own matches no [track] and would 404
      { source: "/learn", destination: "/learn/core", permanent: true },
    ];
  },
};

export default nextConfig;
