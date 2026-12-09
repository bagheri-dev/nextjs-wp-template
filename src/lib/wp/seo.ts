import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import type { WpSeo } from "./types";

export function normalizeCanonicalPath(pathname = "/"): string {
    const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return `${siteConfig.url}${cleanPath}`;
}

export function truncateSeoText(text: string, maxLength: number): string {
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length <= maxLength) {
        return clean;
    }
    return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export function buildWpMetadata(
    seo: WpSeo | undefined,
    pathname = "/",
): Metadata {
    const canonicalUrl = normalizeCanonicalPath(pathname);

    if (!seo) {
        return {
            alternates: {
                canonical: canonicalUrl,
            },
        };
    }

    return {
        title: seo.title,
        description: seo.description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: seo.title,
            description: seo.description,
            url: canonicalUrl,
            type: "website",
            locale: siteConfig.locale,
            siteName: siteConfig.name,
            images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: seo.title,
            description: seo.description,
            images: seo.ogImage ? [seo.ogImage] : undefined,
        },
    };
}