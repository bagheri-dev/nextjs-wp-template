import { WordPressAPIError } from "@/lib/errors";

const getWpBaseUrl = (): string => {
    const url = process.env.WORDPRESS_URL;
    if (!url) {
        throw new Error("WORDPRESS_URL is not defined in environment variables");
    }
    return url.replace(/\/+$/, "");
};

export interface WcFetchOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    params?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
    cartToken?: string;
    tags?: string[];
    revalidate?: number | false;
    noStore?: boolean;
}

export interface WcFetchResult<T> {
    data: T;
    total: number;
    totalPages: number;
    cartToken: string | null;
}

export async function wcFetch<T>(
    endpoint: string,
    options: WcFetchOptions = {}
): Promise<WcFetchResult<T>> {
    const {
        method = "GET",
        params,
        body,
        cartToken,
        tags = ["wc"],
        revalidate = 3600,
        noStore = false,
    } = options;

    const cleanEndpoint = endpoint.replace(/^\/+/, "");
    const url = new URL(`${getWpBaseUrl()}/wp-json/wc/store/v1/${cleanEndpoint}`);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
                url.searchParams.set(key, String(value));
            }
        });
    }

    const headers: Record<string, string> = {
        Accept: "application/json",
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (cartToken) {
        headers["Cart-Token"] = cartToken;
    }

    const fetchInit: RequestInit = {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10000),
    };

    if (noStore || method !== "GET") {
        fetchInit.cache = "no-store";
    } else {
        fetchInit.next = { revalidate, tags };
    }

    const response = await fetch(url.toString(), fetchInit);

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message =
            errorBody?.message || `WC Fetch Error (${response.status}): ${cleanEndpoint}`;
        throw new WordPressAPIError(
            message,
            response.status,
            `wc/store/v1/${cleanEndpoint}`,
            errorBody?.code
        );
    }

    const data = (await response.json()) as T;
    const total = Number(response.headers.get("X-WP-Total") || 0);
    const totalPages = Number(response.headers.get("X-WP-TotalPages") || 1);
    const newCartToken = response.headers.get("Cart-Token");

    return {
        data,
        total,
        totalPages,
        cartToken: newCartToken,
    };
}