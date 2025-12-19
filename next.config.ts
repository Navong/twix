import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Performance optimizations */
  
  // Compiler optimizations
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === "production" ? {
      exclude: ["error", "warn"],
    } : false,
  },
  
  // Image optimization with remotePatterns (replacing deprecated domains)
  images: {
    remotePatterns: [
      // Giphy CDN
      {
        protocol: 'https',
        hostname: '*.giphy.com',
      },
      // Cloudinary (for uploaded images)
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      // Clerk user images
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
      },
      {
        protocol: 'https',
        hostname: '*.clerk.com',
      },
    ],
    // Optimize image formats
    formats: ['image/avif', 'image/webp'],
    // Reduce image quality slightly for faster loading
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  
  // Experimental features
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
    // Enable optimized package imports for better tree-shaking
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      '@radix-ui/react-dialog',
      '@radix-ui/react-avatar',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-tabs',
      '@radix-ui/react-scroll-area',
      '@radix-ui/react-separator',
      '@radix-ui/react-label',
    ],
  },
  
  // Enable powered by header removal for smaller response size
  poweredByHeader: false,
  
  // Optimize production builds
  productionBrowserSourceMaps: false,
};

export default nextConfig;
