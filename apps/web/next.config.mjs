/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client", "@relay/db"]
  }
};

export default nextConfig;
// Force reload to pick up static assets like relay_dark.webp
