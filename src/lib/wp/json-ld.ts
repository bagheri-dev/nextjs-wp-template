import { siteConfig } from "@/site.config";

export interface FaqSchemaItem {
    question: string;
    answer: string;
}

export interface ProductSchemaInput {
    name: string;
    slug: string;
    sku?: string;
    description?: string;
    images: string[];
    price: number | null;
    currencySymbol?: string;
    inStock: boolean;
    brandName?: string;
}

export interface ProductReviewSchemaInput {
    id: number;
    authorName: string;
    rating: number;
    content: string;
    date?: string;
}

export interface ArticleSchemaInput {
    title: string;
    slug: string;
    excerpt: string;
    image: string;
    authorName: string;
    datePublished?: string;
    dateModified?: string;
}

function toAbsoluteUrl(url: string): string {
    if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }
    const clean = url.startsWith("/") ? url : `/${url}`;
    return `${siteConfig.url}${clean}`;
}

export function buildOrganizationSchema() {
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
        logo: toAbsoluteUrl(siteConfig.ogImage),
        ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
        ...(siteConfig.contact.phone
            ? { telephone: siteConfig.contact.phone }
            : {}),
        ...(siteConfig.contact.address
            ? {
                address: {
                    "@type": "PostalAddress",
                    streetAddress: siteConfig.contact.address,
                    addressCountry: "IR",
                },
            }
            : {}),
    };
}

export function buildWebSiteSchema() {
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.url,
        inLanguage: siteConfig.locale.replace("_", "-"),
    };
}

export function buildFaqSchema(items: FaqSchemaItem[]) {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
            },
        })),
    };
}

export function buildBreadcrumbSchema(
    items: Array<{ name: string; path: string }>,
) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: toAbsoluteUrl(item.path),
        })),
    };
}

export function buildProductSchema(
    product: ProductSchemaInput,
    reviews: ProductReviewSchemaInput[] = [],
) {
    const productUrl = `${siteConfig.url}/products/${encodeURIComponent(product.slug)}`;
    const isToman = (product.currencySymbol || "").includes("تومان");
    const priceInRials =
        product.price !== null
            ? isToman
                ? product.price * 10
                : product.price
            : null;

    const validReviews = reviews.filter((r) => r.rating >= 1 && r.rating <= 5);

    if (priceInRials === null && validReviews.length === 0) {
        return null;
    }

    const avgRating =
        validReviews.length > 0
            ? Number(
                (
                    validReviews.reduce((sum, r) => sum + r.rating, 0) /
                    validReviews.length
                ).toFixed(1),
            )
            : null;

    return {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        ...(product.sku ? { sku: product.sku } : {}),
        description: product.description || product.name,
        image: product.images.map(toAbsoluteUrl),
        brand: {
            "@type": "Brand",
            name: product.brandName || siteConfig.name,
        },
        ...(priceInRials !== null
            ? {
                offers: {
                    "@type": "Offer",
                    url: productUrl,
                    priceCurrency: "IRR",
                    price: priceInRials,
                    itemCondition: "https://schema.org/NewCondition",
                    availability: product.inStock
                        ? "https://schema.org/InStock"
                        : "https://schema.org/OutOfStock",
                },
            }
            : {}),
        ...(avgRating !== null
            ? {
                aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: avgRating,
                    reviewCount: validReviews.length,
                },
                review: validReviews.slice(0, 5).map((r) => ({
                    "@type": "Review",
                    author: {
                        "@type": "Person",
                        name: r.authorName,
                    },
                    reviewRating: {
                        "@type": "Rating",
                        ratingValue: r.rating,
                        bestRating: 5,
                        worstRating: 1,
                    },
                    reviewBody: r.content,
                    ...(r.date ? { datePublished: r.date } : {}),
                })),
            }
            : {}),
    };
}

export function buildArticleSchema(post: ArticleSchemaInput) {
    const postUrl = `${siteConfig.url}/blog/${encodeURIComponent(post.slug)}`;

    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.excerpt,
        image: toAbsoluteUrl(post.image),
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": postUrl,
        },
        author: {
            "@type": "Person",
            name: post.authorName,
        },
        publisher: {
            "@type": "Organization",
            name: siteConfig.name,
            logo: {
                "@type": "ImageObject",
                url: toAbsoluteUrl(siteConfig.ogImage),
            },
        },
        ...(post.datePublished ? { datePublished: post.datePublished } : {}),
        ...(post.dateModified ? { dateModified: post.dateModified } : {}),
        inLanguage: siteConfig.locale.replace("_", "-"),
    };
}