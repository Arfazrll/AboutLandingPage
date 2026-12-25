import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.html": {
        condition: { query: /^\?raw$/ },
        type: "raw",
      },
      "*.svg": {
        condition: { query: /^\?raw$/ },
        type: "raw",
      },
    },
  },
  webpack(config) {
    config.module.rules.push({
      resourceQuery: /raw/,
      type: "asset/source",
    });
    return config;
  },
  async rewrites() {
    return [
      {
        source: "/family.html",
        destination: "/family",
      },
      {
        source: "/plane.html",
        destination: "/plane",
      },
    ];
  },
};

export default nextConfig;
