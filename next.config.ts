import type { NextConfig } from "next";

const wpUrl = process.env.WORDPRESS_URL;
const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];

if (wpUrl) {
  try {
    const parsedUrl = new URL(wpUrl);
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
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns,
  },
};

export default nextConfig;