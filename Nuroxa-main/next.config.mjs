/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/users/:path*',
        destination: 'http://localhost:8080/api/users/:path*',
      },
      {
        source: '/api/concierge',
        destination: 'http://localhost:5000/api/concierge',
      },
      {
        source: '/api/products/:path*',
        destination: 'http://localhost:8080/api/watches/:path*',
      },
      {
        source: '/api/products',
        destination: 'http://localhost:8080/api/watches',
      },
      {
        source: '/api/watches/:path*',
        destination: 'http://localhost:8080/api/watches/:path*',
      },
      {
        source: '/api/commands/:path*',
        destination: 'http://localhost:8080/api/commands/:path*',
      },
      {
        source: '/api/orders/:path*',
        destination: 'http://localhost:8080/api/orders/:path*',
      },
    ];
  },
};

export default nextConfig;
