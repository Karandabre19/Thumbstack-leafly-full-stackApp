import type { NextConfig } from "next";

/**
 * Server-only, deliberately not NEXT_PUBLIC_. The rewrite below is resolved by
 * the Next server; the browser only ever sees same-origin /api/*, so the API's
 * real origin never reaches the client bundle.
 */
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  reactCompiler: true,

  images: {
    // images.domains is deprecated in Next 16 — remotePatterns only.
    //
    // Cloudinary (cover tier 1) is the sole optimised host. Tier 2 lets a user
    // paste a URL from anywhere, and those render through a plain <img>:
    // remotePatterns cannot enumerate the open web, and widening this to a
    // wildcard to serve an optional fallback would be the wrong trade
    // (spec §7.3).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },

  /**
   * The entire auth design rests on this rewrite.
   *
   * Proxying /api through the web origin makes the session cookie same-origin,
   * which means proxy.ts can actually read it, there is no CORS configuration
   * at all, and dev and production behave identically no matter which hosts
   * the two apps end up on (spec §4.1).
   *
   * Array-form rewrites are checked after the filesystem, so a real route at
   * app/api/* would win over this. There are none, by design.
   */
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_ORIGIN}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
