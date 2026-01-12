import type { NextConfig } from "next";
import path from "path";
import withPWA from "next-pwa";

const nextConfig: NextConfig = {
  /* config options here */
  // Explicitly set the workspace root to fix lockfile detection
  // This prevents Next.js from looking in parent directories for dependencies
  outputFileTracingRoot: path.resolve(process.cwd()),
  // Disable Turbopack - next-pwa requires Webpack
  // Webpack is required for PWA service worker generation
  turbopack: {},
};

// Progressive Web App (PWA) configuration
// IMPORTANT: PWA is ALWAYS disabled in development mode to prevent constant page refreshes
// This is because next-pwa regenerates the service worker on every file change in watch mode,
// causing infinite refresh loops. PWA must be tested in production builds (npm run build + npm start)
const pwaConfig = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development", // Always disable in dev - no exceptions
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: "NetworkFirst",
      options: {
        cacheName: "offlineCache",
        expiration: {
          maxEntries: 200,
        },
      },
    },
    // Cache dashboard shell
    {
      urlPattern: /\/dashboard/,
      handler: "NetworkFirst",
      options: {
        cacheName: "dashboard-cache",
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
      },
    },
    // Cache tasks API - use CacheFirst for better offline support
    {
      urlPattern: /\/api\/tasks/,
      handler: "CacheFirst",
      options: {
        cacheName: "tasks-api-cache",
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours for offline support
        },
        networkTimeoutSeconds: 3, // Fallback to cache if network takes > 3s
      },
    },
    // Cache static assets
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
      handler: "CacheFirst",
      options: {
        cacheName: "static-images",
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
  ],
});

export default pwaConfig(nextConfig);
