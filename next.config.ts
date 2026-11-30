import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pin the project root so Next doesn't pick up a lockfile from a parent directory
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  images: { formats: ['image/avif', 'image/webp'] },
  experimental: { optimizePackageImports: ['framer-motion', 'simple-icons'] },
};

export default nextConfig;
