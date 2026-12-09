import { NextResponse } from "next/server";

const RESULT_COOKIE = "zarinpal_callback_result";
const RESULT_PAGE_PATH = "/callback_order/result";

interface ZarinpalResult {
    success?: string;
    status?: string;
    message?: string;
    order_id?: string;
    order_status?: string;
    authority?: string;
    gateway_status?: string;
    code?: string;
    ref_id?: string;
    card_pan?: string;
    fee_type?: string;
    fee?: string;
}

function getPublicOrigin(request: Request): string {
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
        return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
    }

    return new URL(request.url).origin;
}

function parseGatewayResult(raw: string): ZarinpalResult {
    try {
        const json = JSON.parse(raw) as unknown;
        if (json && typeof json === "object" && !Array.isArray(json)) {
            const fields = new Set<keyof ZarinpalResult>([
                "success",
                "status",
                "message",
                "order_id",
                "order_status",
                "authority",
                "gateway_status",
                "code",
                "ref_id",
                "card_pan",
                "fee_type",
                "fee",
            ]);
            return Object.fromEntries(
                Object.entries(json)
                    .filter(
                        ([key, value]) =>
                            fields.has(key as keyof ZarinpalResult) &&
                            ["string", "number", "boolean"].includes(typeof value),
                    )
                    .map(([key, value]) => [key, String(value)]),
            ) as ZarinpalResult;
        }
    } catch {}

    return raw.split(/,(?=[a-z_]+:)/i).reduce<ZarinpalResult>((result, part) => {
        const separator = part.indexOf(":");
        if (separator === -1) return result;

        const key = part.slice(0, separator).trim();
        const value = part.slice(separator + 1).trim();
        if (
            key === "success" ||
            key === "status" ||
            key === "message" ||
            key === "order_id" ||
            key === "order_status" ||
            key === "authority" ||
            key === "gateway_status" ||
            key === "code" ||
            key === "ref_id" ||
            key === "card_pan" ||
            key === "fee_type" ||
            key === "fee"
        ) {
            result[key] = value;
        }
        return result;
    }, {});
}

export async function POST(request: Request) {
    let resultData: FormData | URLSearchParams;

    try {
        const contentType = request.headers.get("content-type") || "";
        resultData = contentType.includes("application/x-www-form-urlencoded")
            ? new URLSearchParams(await request.text())
            : await request.formData();
    } catch {
        return new NextResponse("Invalid payment callback request", {
            status: 400,
        });
    }

    const raw = resultData.get("zarinpal_result");
    if (typeof raw !== "string" || !raw.trim()) {
        return new NextResponse("Missing zarinpal_result", { status: 400 });
    }

    const result = parseGatewayResult(raw);
    const redirectUrl = new URL(RESULT_PAGE_PATH, getPublicOrigin(request));
    const response = NextResponse.redirect(redirectUrl, 303);

    response.cookies.set(
        RESULT_COOKIE,
        Buffer.from(JSON.stringify(result)).toString("base64url"),
        {
            httpOnly: true,
            maxAge: 180,
            path: RESULT_PAGE_PATH,
            sameSite: "lax",
            secure: redirectUrl.protocol === "https:",
        },
    );
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
}