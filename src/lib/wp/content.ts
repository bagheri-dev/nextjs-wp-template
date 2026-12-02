import { wpFetch } from "./client";
import type {
    WpAuthor,
    WpBaseItem,
    WpCategory,
    WpListResponse,
    WpQueryParams,
    WpSiteConfig,
    WpTag,
} from "./types";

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
        params?: WpQueryParams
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

    getById: async <TAcf = Record<string, unknown>>(
        postType: string,
        id: number
    ): Promise<WpBaseItem<TAcf> | null> => {
        try {
            const { data } = await wpFetch<WpBaseItem<TAcf>>(
                `wp/v2/${postType}/${id}`,
                {
                    tags: ["wp", postType, `${postType}-id-${id}`],
                }
            );
            return data;
        } catch {
            return null;
        }
    },

    getAllSlugs: async (postType: string, limit = 100): Promise<string[]> => {
        const { data } = await wpFetch<Array<{ slug: string }>>(
            `wp/v2/${postType}`,
            {
                params: {
                    per_page: limit,
                    _fields: "slug",
                },
                tags: ["wp", postType],
            }
        );

        return data.map((item) => safeDecodeSlug(item.slug));
    },

    getCategories: async (
        params?: WpQueryParams
    ): Promise<WpListResponse<WpCategory>> => {
        return wpFetch<WpCategory[]>("wp/v2/categories", {
            params: {
                per_page: 50,
                hide_empty: true,
                ...params,
            },
            tags: ["wp", "categories"],
        });
    },

    getTags: async (params?: WpQueryParams): Promise<WpListResponse<WpTag>> => {
        return wpFetch<WpTag[]>("wp/v2/tags", {
            params: {
                per_page: 50,
                hide_empty: true,
                ...params,
            },
            tags: ["wp", "tags"],
        });
    },

    getAuthors: async (
        params?: WpQueryParams
    ): Promise<WpListResponse<WpAuthor>> => {
        return wpFetch<WpAuthor[]>("wp/v2/users", {
            params: {
                per_page: 50,
                ...params,
            },
            tags: ["wp", "authors"],
        });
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