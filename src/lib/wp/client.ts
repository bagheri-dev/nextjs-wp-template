import { WordPressAPIError } from "@/lib/errors";

const getWpBaseUrl = (): string => {
    const url = process.env.WORDPRESS_URL;
    if (!url) {
        throw new Error("WORDPRESS_URL is not defined in environment variables");
    }
    return url.replace(/\/+$/, "");
};

export interface WpFetchOptions {
    params?: Record<string, string | number | boolean | undefined>;
    tags?: string[];
    revalidate?: number | false;
}

export interface WpFetchResult<T> {
    data: T;
    total: number;
    totalPages: number;
}

export async function wpFetch<T>(
    endpoint: string,
    options: WpFetchOptions = {}
): Promise<WpFetchResult<T>> {
    const { params, tags = ["wp"], revalidate = 3600 } = options;
    const cleanEndpoint = endpoint.replace(/^\/+/, "");
    const url = new URL(`${getWpBaseUrl()}/wp-json/${cleanEndpoint}`);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
                url.searchParams.set(key, String(value));
            }
        });
    }

    const response = await fetch(url.toString(), {
        headers: {
            Accept: "application/json",
        },
        next: {
            revalidate,
            tags,
        },
        signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message =
            errorBody?.message || `WP Fetch Error (${response.status}): ${cleanEndpoint}`;
        throw new WordPressAPIError(
            message,
            response.status,
            cleanEndpoint,
            errorBody?.code
        );
    }

    const data = (await response.json()) as T;
    const total = Number(response.headers.get("X-WP-Total") || 0);
    const totalPages = Number(response.headers.get("X-WP-TotalPages") || 1);

    return {
        data,
        total,
        totalPages,
    };
}