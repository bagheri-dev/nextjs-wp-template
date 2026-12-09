import { headers } from "next/headers";
import { siteConfig } from "@/site.config";

export async function isHttpsRequest(): Promise<boolean> {
    const headerStore = await headers();
    const forwardedProto = headerStore.get("x-forwarded-proto");
    if (forwardedProto) {
        return forwardedProto.split(",")[0]?.trim() === "https";
    }

    const origin = headerStore.get("origin") || headerStore.get("referer");
    if (origin) {
        return origin.startsWith("https://");
    }

    return siteConfig.url.startsWith("https://");
}