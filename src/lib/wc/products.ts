import { wcFetch } from "./client";
import type { WcCategory, WcListResponse, WcProduct } from "./types";

const safeDecodeSlug = (slug: string): string => {
    try {
        return decodeURIComponent(slug);
    } catch {
        return slug;
    }
};

export const wcProducts = {
    getList: async (
        params?: Record<string, string | number | boolean | undefined>
    ): Promise<WcListResponse<WcProduct>> => {
        const { data, total, totalPages } = await wcFetch<WcProduct[]>("products", {
            params: {
                per_page: 12,
                ...params,
            },
            tags: ["wc", "products"],
        });

        return { data, total, totalPages };
    },

    getBySlug: async (slug: string): Promise<WcProduct | null> => {
        const decodedSlug = safeDecodeSlug(slug);
        const encodedSlug = encodeURIComponent(decodedSlug);
        const tags = ["wc", "products", `products-${decodedSlug}`];

        try {
            const { data } = await wcFetch<WcProduct>(`products/${encodedSlug}`, {
                tags,
            });
            if (data && data.id) {
                return data;
            }
        } catch {}

        try {
            const { data } = await wcFetch<WcProduct[]>("products", {
                params: { slug: decodedSlug },
                tags,
            });
            if (Array.isArray(data) && data.length > 0) {
                return data[0];
            }
        } catch {}

        try {
            const { data } = await wcFetch<WcProduct[]>("products", {
                params: { slug: encodedSlug.toLowerCase() },
                tags,
            });
            if (Array.isArray(data) && data.length > 0) {
                return data[0];
            }
        } catch {}

        return null;
    },

    getCategories: async (
        params?: Record<string, string | number | boolean | undefined>
    ): Promise<WcListResponse<WcCategory>> => {
        const { data, total, totalPages } = await wcFetch<WcCategory[]>(
            "products/categories",
            {
                params: {
                    per_page: 50,
                    ...params,
                },
                tags: ["wc", "product-categories"],
            }
        );

        return { data, total, totalPages };
    },
};