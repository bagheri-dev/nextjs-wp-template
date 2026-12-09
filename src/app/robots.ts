import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/", "/checkout", "/profile", "/callback_order"],
        },
        sitemap: `${siteConfig.url}/sitemap.xml`,
    };
}