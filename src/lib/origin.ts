import { siteConfig } from "@/site.config";

export function getPublicOrigin(request: Request): string {
    const forwardedHost = request.headers
        .get("x-forwarded-host")
        ?.split(",")[0]
        ?.trim();
    const host = forwardedHost || request.headers.get("host")?.trim();
    const forwardedProto = request.headers
        .get("x-forwarded-proto")
        ?.split(",")[0]
        ?.trim();

    if (host) {
        const proto =
            forwardedProto ||
            (new URL(request.url).protocol === "https:" ? "https" : "http");
        return `${proto}://${host}`;
    }

    if (process.env.NEXT_PUBLIC_SITE_URL) {
        return siteConfig.url;
    }

    return new URL(request.url).origin;
}