/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow better-sqlite3 native module in API routes
  experimental: {
    serverComponentsExternalPackages: ["better-sqlite3"],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
