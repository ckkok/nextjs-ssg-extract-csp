import type { NextConfig } from "next";

const cspHeader = `
  default-src 'self';
  script-src 'self';
  style-src 'self' 'strict-dynamic';
  img-src 'self' blob: data:;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    sri: {
      algorithm: "sha256",
    }
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader.replace(/\n/g, ""),
          }
        ]
      }
    ]
  },
  output: "export",
};

export default nextConfig;
