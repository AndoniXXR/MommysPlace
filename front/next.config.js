/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['rule34.xxx', 'rule34.paheal.net', 'e621.net'],
    unoptimized: true
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3003/api/:path*'
      }
    ];
  }
};

module.exports = nextConfig;