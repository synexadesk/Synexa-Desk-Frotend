import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // "Contacts" was renamed to "Comment to Review"; keep old links working.
      { source: "/customers", destination: "/comment-to-review", permanent: true },
      { source: "/customers/:path*", destination: "/comment-to-review", permanent: true },
    ];
  },
};

export default nextConfig;
