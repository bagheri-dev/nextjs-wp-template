# Next.js + Headless WordPress Starter

A minimal, production-ready starter template for building corporate websites, blogs, and e-commerce storefronts with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Headless WordPress**.

## Architecture

- **Zero API Proxy Boilerplate:** Server Components fetch directly from WordPress REST API without intermediate `app/api` routes.
- **WordPress Core Plugin (`wp-plugin/headless-core`):** Automatically exposes featured images, ACF fields, taxonomies, SEO metadata (RankMath/Yoast), and a unified `/core/v1/init` endpoint for menus and site options.
- **On-Demand Revalidation:** Single `/api/revalidate` endpoint triggered automatically by WordPress webhooks on content or menu updates.
- **Dynamic SEO & Sitemap:** Built-in `buildWpMetadata` helper, dynamic `sitemap.ts`, and `robots.ts`.
- **Server Actions:** Ready-to-use Zod-validated form handling in `src/actions/form.ts`.
- **Optional WooCommerce Module (`src/lib/wc`):** Isolated Store API client for products and cart management. Delete this folder for non-shop projects.

## Project Structure

```text
├── wp-plugin/
│   └── headless-core/
│       └── headless-core.php
└── src/
    ├── actions/
    │   └── form.ts
    ├── app/
    │   ├── api/revalidate/route.ts
    │   ├── robots.ts
    │   └── sitemap.ts
    └── lib/
        ├── wp/
        │   ├── client.ts
        │   ├── content.ts
        │   ├── seo.ts
        │   └── types.ts
        └── wc/
            ├── cart.ts
            ├── client.ts
            ├── products.ts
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
WORDPRESS_URL=[https://cms.example.com](https://cms.example.com)
REVALIDATE_SECRET=your-secret-token-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000

```

### 3. Install the WordPress Plugin

1. Zip the `wp-plugin/headless-core` directory.
2. Upload and activate it in WordPress (`Plugins > Add New > Upload Plugin`).
3. Go to `Settings > Headless Core` in WordPress and enter:
* **Next.js Revalidate URL:** `https://your-frontend.com/api/revalidate`
* **Revalidate Secret:** Must match `REVALIDATE_SECRET` in `.env.local`



### 4. Run Development Server

```bash
pnpm dev

```

## Usage

### Fetching Content (Posts, Pages, Custom Post Types)

```ts
import { wp } from "@/lib/wp/content";

const { data: posts, totalPages } = await wp.getList("posts", { page: 1, per_page: 12 });
const project = await wp.getBySlug("projects", "my-project-slug");
const config = await wp.getGlobalConfig();

```

### Generating Metadata

```ts
import { wp } from "@/lib/wp/content";
import { buildWpMetadata } from "@/lib/wp/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await wp.getBySlug("posts", slug);
  return buildWpMetadata(post?.seo_data, `/blog/${slug}`);
}

```

### WooCommerce (Optional)

```ts
import { wcProducts } from "@/lib/wc/products";
import { wcCart } from "@/lib/wc/cart";

const { data: products } = await wcProducts.getList({ per_page: 12 });
const { cart, cartToken } = await wcCart.addItem(123, 1);

```
For corporate or blog sites without WooCommerce, simply remove src/lib/wc.