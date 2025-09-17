/** @type {import('next').NextConfig} */

// Environment detection
const isDev = process.env.NODE_ENV === 'development';

// Add this line to see the environment during build
console.log('🔍 Build Environment:', process.env.NODE_ENV);
console.log('🔍 isDev value:', isDev);

const nextConfig = {
  // Add this section to handle path aliases
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, 'src'),
    };
    return config;
  },
  
  images: {
    remotePatterns: isDev 
      ? [
          // Development: Allow localhost and development domains
          {
            protocol: 'http',
            hostname: 'localhost',
          },
          {
            protocol: 'https',
            hostname: '**',
          },
        ]
      : [
          // Production: Restrict to production domains only
          {
            protocol: 'https',
            hostname: 'chakraopen.co',
          }
        ],
  },
  
  // Environment-specific optimizations
  ...(isDev && {
    // Development-only settings
    reactStrictMode: true,
    swcMinify: false, // Disable minification for debugging
  }),
  
  ...(!isDev && {
    // Production-only settings
    swcMinify: true,
    compress: true,
    poweredByHeader: false,
  }),
  
  // Environment-aware API configuration
  env: {
    CUSTOM_API_URL: isDev 
      ? process.env.DEV_API_URL || 'http://localhost:3000/api'
      : process.env.PROD_API_URL || 'https://chakraopen.co/api',
  },
}

module.exports = nextConfig
