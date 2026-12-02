export interface SiteConfig {
    name: string;
    description: string;
    url: string;
    locale: string;
    dir: "rtl" | "ltr";
    ogImage: string;
    links: {
        github?: string;
        instagram?: string;
        telegram?: string;
        linkedin?: string;
    };
    contact: {
        email: string;
        phone: string;
        address: string;
    };
}

const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const siteConfig: SiteConfig = {
    name: "WP Next Starter",
    description:
        "Production-ready Next.js 16 + Headless WordPress & WooCommerce starter template.",
    url: siteUrl,
    locale: "fa_IR",
    dir: "rtl",
    ogImage: `${siteUrl}/opengraph-image`,
    links: {
        github: "",
        instagram: "",
        telegram: "",
        linkedin: "",
    },
    contact: {
        email: "info@example.com",
        phone: "+982100000000",
        address: "",
    },
};