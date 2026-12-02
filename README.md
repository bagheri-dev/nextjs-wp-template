# Next.js 16 + Headless WordPress & WooCommerce Starter

A production-ready, UI-agnostic starter template for building corporate websites, blogs, and e-commerce storefronts with **Next.js 16 (App Router, Turbopack, Cache Components)**, **React 19**, **TypeScript**, **Zod**, and **Headless WordPress / WooCommerce**.

## Key Features

- **Zero API Proxy Boilerplate:** Server Components fetch directly from WordPress REST API and WooCommerce Store API with typed error handling (`WordPressAPIError`) and request timeouts.
- **Custom WordPress Plugin (`wp-plugin/headless-core`):** Exposes featured image metadata, ACF fields, taxonomies, Rank Math / Yoast SEO data, unified `/core/v1/init` (menus & options), rate-limited form/review endpoints, and automated revalidation webhooks.
- **On-Demand Tag Revalidation:** Single `/api/revalidate` endpoint triggered automatically from WordPress on post, page, WooCommerce product, menu, ACF options, and comment status updates.
- **Centralized Site Config & Dynamic SEO:** Single-source `src/site.config.ts`, `buildWpMetadata` helper, dynamic `opengraph-image.tsx` (`next/og`), `sitemap.ts`, and `robots.ts`.
- **Type-Safe Server Actions & Zod Schemas:** Pre-built validation schemas (`src/lib/schemas`) and Server Actions (`src/actions`) for contact forms, blog comments, product reviews, and WooCommerce cart operations.
- **Optional WooCommerce Module (`src/lib/wc`):** Isolated Store API client with resilient multi-step Unicode/RTL slug resolution. Remove `src/lib/wc`, `src/actions/cart.ts`, and `src/actions/product-review.ts` for non-shop projects.

## Comparison: `wp-next-starter` vs `9d8dev/next-wp`

| Feature | `wp-next-starter` | `9d8dev/next-wp` |
| :--- | :--- | :--- |
| **Primary Focus** | Corporate sites, blogs, and WooCommerce storefronts | Content-driven sites and blogs |
| **WooCommerce Support** | Built-in Store API (`products`, `categories`, `cart`, `reviews`) | Not included |
| **WordPress Plugin** | Custom `headless-core` plugin (CPTs, SEO/ACF fields, rate limiting, WC & comment webhooks) | Relies on default WordPress REST API |
| **Forms & Mutations** | Centralized Zod schemas + React 19 Server Actions (contact, comments, product reviews) | Primarily read-focused |
| **Unicode / RTL Slugs** | Multi-step decoding & fallback resolution for non-ASCII slugs | Standard slug lookup |
| **UI Coupling** | UI-agnostic core (bring any design system) | Pre-wired with `shadcn/ui` components |
| **Next.js 16 Features** | `cacheComponents` and `partialPrefetching` enabled out of the box | Standard App Router setup |

## Project Structure

```text
├── wp-plugin/
│   └── headless-core/
│       └── headless-core.php
└── src/
    ├── site.config.ts
    ├── actions/
    │   ├── cart.ts
    │   ├── comment.ts
    │   ├── form.ts
    │   └── product-review.ts
    ├── app/
    │   ├── api/revalidate/route.ts
    │   ├── layout.tsx
    │   ├── opengraph-image.tsx
    │   ├── page.tsx
    │   ├── robots.ts
    │   └── sitemap.ts
    └── lib/
        ├── errors.ts
        ├── schemas/
        │   ├── comment.ts
        │   ├── contact.ts
        │   └── product-review.ts
        ├── wc/
        │   ├── cart.ts
        │   ├── client.ts
        │   ├── products.ts
        │   └── types.ts
        └── wp/
            ├── client.ts
            ├── content.ts
            ├── seo.ts
            └── types.ts

```

## Quick Start

### 1. Install Dependencies

```bash
pnpm install

```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and set your values:

```env
WORDPRESS_URL=https://cms.example.com
REVALIDATE_SECRET=your-secret-token-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000

```

Update `src/site.config.ts` with your project name, description, locale, and contact details.

### 3. Install the WordPress Plugin

1. Zip the `wp-plugin/headless-core` directory.
2. Upload and activate it in WordPress (`Plugins > Add New > Upload Plugin`).
3. Go to `Settings > Permalinks` and click **Save Changes** to flush rewrite rules.
4. Go to `Settings > Headless Core` and configure:
* **Next.js Revalidate URL:** `https://your-frontend.com/api/revalidate`
* **Revalidate Secret:** Must match `REVALIDATE_SECRET` in `.env.local`



### 4. Run Development Server

```bash
pnpm dev

```

## Usage

### Fetching Content, Taxonomies & Authors

```ts
import { wp } from "@/lib/wp/content";

const { data: posts, totalPages } = await wp.getList("posts", {
    page: 1,
    per_page: 12,
    search: "nextjs",
});
const post = await wp.getBySlug("posts", "my-post-slug");
const categories = await wp.getCategories();
const authors = await wp.getAuthors();
const config = await wp.getGlobalConfig();

```

### Generating Metadata

```ts
import { wp } from "@/lib/wp/content";
import { buildWpMetadata } from "@/lib/wp/seo";

export async function generateMetadata({
                                           params,
                                       }: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const post = await wp.getBySlug("posts", slug);
    return buildWpMetadata(post?.seo_data, `/blog/${slug}`);
}

```

### WooCommerce Store API (Optional)

```ts
import { wcProducts } from "@/lib/wc/products";
import { wcCart } from "@/lib/wc/cart";

const { data: products } = await wcProducts.getList({ per_page: 12 });
const product = await wcProducts.getBySlug("product-slug");
const { cart, cartToken } = await wcCart.addItem(123, 1);

```

## Note on Next.js 16 `cacheComponents`

Because `cacheComponents: true` is enabled in `next.config.ts`, dynamic routes that read `params`, `searchParams`, or perform uncached fetches must wrap their async data-fetching component inside `<Suspense fallback={...}>` to prevent blocking prerender errors during `next build`.
