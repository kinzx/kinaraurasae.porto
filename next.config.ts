import type { NextConfig } from "next";

const ADMIN_SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cache-Control', value: 'no-store, max-age=0' },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      { source: '/login', headers: ADMIN_SECURITY_HEADERS },
      { source: '/dashboard', headers: ADMIN_SECURITY_HEADERS },
      { source: '/api/auth/:path*', headers: ADMIN_SECURITY_HEADERS },
    ];
  },
};

export default nextConfig;
