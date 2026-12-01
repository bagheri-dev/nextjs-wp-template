import type { Metadata } from "next";
import type { WpSeo } from "./types";

const getSiteUrl = (): string => {
    return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
        /\/+$/,
        ""
    );
};

export function buildWpMetadata(
    seo: WpSeo | undefined,
    pathname = "/"
): Metadata {
    const siteUrl = getSiteUrl();
    const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
    const canonicalUrl = `${siteUrl}${cleanPath}`;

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