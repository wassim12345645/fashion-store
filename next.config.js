/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output: self-contained server for Docker / VPS deploys
  output: 'standalone',
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

module.exports = nextConfig;
