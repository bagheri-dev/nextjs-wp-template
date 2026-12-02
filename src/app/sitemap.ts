import type { MetadataRoute } from "next";
import { wp } from "@/lib/wp/content";

interface SitemapSource {
    postType: string;
    routePrefix: string;
    priority: number;
}

const SITEMAP_SOURCES: SitemapSource[] = [
    { postType: "pages", routePrefix: "", priority: 0.8 },
    { postType: "posts", routePrefix: "/blog", priority: 0.7 },
];

const normalizeSlug = (slug: string): string => {
    try {
        return encodeURIComponent(decodeURIComponent(slug));
    } catch {
        return encodeURIComponent(slug);
    }
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = (
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const entries: MetadataRoute.Sitemap = [
        {
            url: siteUrl,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 1,
        },
    ];

    const results = await Promise.allSettled(
        SITEMAP_SOURCES.map(async (source) => {
            const { data } = await wp.getList(source.postType, { per_page: 100 });
            return data.map((item) => ({
                url: `${siteUrl}${source.routePrefix}/${normalizeSlug(item.slug)}`,
                lastModified: new Date(item.modified),
                changeFrequency: "weekly" as const,
                priority: source.priority,
            }));
        })
    );

    for (const result of results) {
        if (result.status === "fulfilled") {
            entries.push(...result.value);
        }
    }

    return entries;
}