import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/graphql",
        destination:
          process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ||
          "http://localhost:8000/graphql",
      },
    ];
  },
};

export default nextConfig;
