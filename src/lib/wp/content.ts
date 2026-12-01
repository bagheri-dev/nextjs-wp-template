import { wpFetch } from "./client";
import type { WpBaseItem, WpListResponse, WpSiteConfig } from "./types";

const safeDecodeSlug = (slug: string): string => {
    try {
        return decodeURIComponent(slug);
    } catch {
        return slug;
    }
};

export const wp = {
    getList: async <TAcf = Record<string, unknown>>(
        postType: string,
        params?: Record<string, string | number | boolean | undefined>
    ): Promise<WpListResponse<WpBaseItem<TAcf>>> => {
        return wpFetch<WpBaseItem<TAcf>[]>(`wp/v2/${postType}`, {
            params: {
                per_page: 12,
                ...params,
            },
            tags: ["wp", postType],
        });
    },

    getBySlug: async <TAcf = Record<string, unknown>>(
        postType: string,
        slug: string
    ): Promise<WpBaseItem<TAcf> | null> => {
        const decodedSlug = safeDecodeSlug(slug);
        const { data } = await wpFetch<WpBaseItem<TAcf>[]>(`wp/v2/${postType}`, {
            params: {
                slug: decodedSlug,
            },
            tags: ["wp", postType, `${postType}-${decodedSlug}`],
        });

        return data[0] ?? null;
    },

    getGlobalConfig: async <TOptions = Record<string, unknown>>(): Promise<
        WpSiteConfig<TOptions>
    > => {
        const { data } = await wpFetch<WpSiteConfig<TOptions>>("core/v1/init", {
            tags: ["wp", "global"],
        });

        return data;
    },
};