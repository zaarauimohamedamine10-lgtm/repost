/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 16 uses environment variables directly instead
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    forceSwcTransforms: true,
  },
}

export default nextConfig
