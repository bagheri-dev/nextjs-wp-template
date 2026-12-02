import type { NextConfig } from "next";

const wpUrl = process.env.WORDPRESS_URL;
const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];

let isLocalWp = false;

if (wpUrl) {
  try {
    const parsedUrl = new URL(wpUrl);
    isLocalWp =
        parsedUrl.hostname === "localhost" ||
        parsedUrl.hostname === "127.0.0.1" ||
        parsedUrl.hostname.startsWith("192.168.") ||
        parsedUrl.hostname.startsWith("10.");

    remotePatterns.push({
      protocol: parsedUrl.protocol.replace(":", "") as "http" | "https",
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      pathname: "/**",
    });
  } catch {
    throw new Error("Invalid WORDPRESS_URL in environment variables");
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns,
    dangerouslyAllowLocalIP: isLocalWp,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
