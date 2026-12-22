import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      // Plain-http image hosts (the local API on localhost:4000) are a
      // development convenience only.
      ...(isDev ? [{ protocol: 'http' as const, hostname: '**' }] : []),
    ],
    // Letting the image optimizer fetch from local/private IP addresses is
    // needed for localhost uploads in development. In production it would let
    // anyone make this server request internal addresses, so it is off there.
    dangerouslyAllowLocalIP: isDev,
    // Disable Image Optimization for local development to avoid localhost issues
    unoptimized: isDev,
  },
  reactStrictMode: true,
  // swcMinify is removed - it's now enabled by default in Next.js 14+
}

export default nextConfig
