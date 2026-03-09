import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '93.188.167.120',
        port: ''
      }
    ]
  },
  transpilePackages: ['geist']
};

export default nextConfig;
