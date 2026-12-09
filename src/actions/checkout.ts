"use server";

import { cookies } from "next/headers";
import { wcCheckout } from "@/lib/wc/checkout";
import {
    checkoutSchema,
    type CheckoutFormValues,
} from "@/lib/schemas/checkout";

const CART_TOKEN_COOKIE = "wc_cart_token";

export type CheckoutActionResult =
    | {
    success: true;
    orderId: number;
    orderNumber: string;
    status: string;
    redirectUrl: string;
}
    | {
    success: false;
    error: string;
};

export type SubmitReceiptActionResult =
    | { success: true }
    | { success: false; error: string };

export async function placeOrderAction(
    values: CheckoutFormValues,
): Promise<CheckoutActionResult> {
    const parsed = checkoutSchema.safeParse(values);
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "اطلاعات واردشده نامعتبر است.",
        };
    }

    const cookieStore = await cookies();
    const cartToken = cookieStore.get(CART_TOKEN_COOKIE)?.value;

    if (!cartToken) {
        return {
            success: false,
            error: "سبد خرید شما خالی است یا منقضی شده است.",
        };
    }

    const d = parsed.data;

    try {
        const result = await wcCheckout.placeOrder(
            {
                billing_address: {
                    first_name: d.firstName,
                    last_name: d.lastName,
                    address_1: d.address,
                    city: d.city,
                    state: d.state,
                    postcode: d.postcode,
                    country: "IR",
                    email: d.email,
                    phone: d.phone,
                },
                shipping_address: {
                    first_name: d.firstName,
                    last_name: d.lastName,
                    address_1: d.address,
                    city: d.city,
                    state: d.state,
                    postcode: d.postcode,
                    country: "IR",
                    phone: d.phone,
                },
                payment_method: d.paymentMethod,
                customer_note: d.customerNote || undefined,
            },
            cartToken,
        );

        cookieStore.delete(CART_TOKEN_COOKIE);

        return {
            success: true,
            orderId: result.order_id,
            orderNumber: result.order_number,
            status: result.status,
            redirectUrl: result.payment_result?.redirect_url || "",
        };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error
                    ? error.message
                    : "خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.",
        };
    }
}

function getSafeReceiptFileName(mimeType: string): string {
    switch (mimeType) {
        case "image/png":
            return "receipt.png";
        case "image/webp":
            return "receipt.webp";
        case "image/gif":
            return "receipt.gif";
        default:
            return "receipt.jpg";
    }
}

function buildMultipartBody(
    fields: Record<string, string>,
    file: { fieldName: string; fileName: string; mimeType: string; data: Buffer },
): { body: Buffer; contentType: string } {
    const boundary = `----NextReceiptBoundary${Date.now()}${Math.random().toString(16).slice(2)}`;
    const chunks: Buffer[] = [];

    for (const [key, value] of Object.entries(fields)) {
        chunks.push(
            Buffer.from(
                `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`,
                "utf8",
            ),
        );
    }

    chunks.push(
        Buffer.from(
            `--${boundary}\r\nContent-Disposition: form-data; name="${file.fieldName}"; filename="${file.fileName}"\r\nContent-Type: ${file.mimeType}\r\n\r\n`,
            "utf8",
        ),
    );
    chunks.push(file.data);
    chunks.push(Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"));

    return {
        body: Buffer.concat(chunks),
        contentType: `multipart/form-data; boundary=${boundary}`,
    };
}

export async function submitOrderReceiptAction(
    orderId: number,
    formData: FormData,
): Promise<SubmitReceiptActionResult> {
    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    const wpUser = process.env.WP_ADMIN_USERNAME;
    const wpAppPassword = process.env.WP_APPLICATION_PASSWORD;

    if (!wpUrl || !wpUser || !wpAppPassword) {
        return { success: false, error: "خطا در پیکربندی احراز هویت سرور." };
    }

    const text = String(formData.get("receipt_text") || "").trim();
    const imageEntry = formData.get("receipt_image");
    const image =
        imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : null;

    if (!text && !image) {
        return {
            success: false,
            error: "وارد کردن متن رسید یا آپلود تصویر رسید الزامی است.",
        };
    }

    const authHeader = `Basic ${Buffer.from(`${wpUser}:${wpAppPassword}`).toString("base64")}`;
    const endpoint = `${wpUrl}/wp-json/primer-card-to-card/v1/orders/${orderId}/receipt`;

    try {
        let response: Response;

        if (image) {
            const mimeType = image.type || "image/jpeg";
            const fileBuffer = Buffer.from(await image.arrayBuffer());
            const fields: Record<string, string> = {
                receipt_type: text ? "text_image" : "image",
            };
            if (text) {
                fields.receipt_text = text;
            }

            const { body, contentType } = buildMultipartBody(fields, {
                fieldName: "receipt_image",
                fileName: getSafeReceiptFileName(mimeType),
                mimeType,
                data: fileBuffer,
            });

            response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    Authorization: authHeader,
                    "Content-Type": contentType,
                    "Content-Length": String(body.length),
                },
                body: new Uint8Array(body),
                cache: "no-store",
                signal: AbortSignal.timeout(15000),
            });
        } else {
            response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: authHeader,
                },
                body: JSON.stringify({
                    receipt_type: "text",
                    receipt_text: text,
                }),
                cache: "no-store",
                signal: AbortSignal.timeout(15000),
            });
        }

        const data = await response.json().catch(() => null);

        if (!response.ok || data?.success === false) {
            return {
                success: false,
                error: data?.error || data?.message || "خطا در ثبت رسید پرداخت.",
            };
        }

        return { success: true };
    } catch {
        return {
            success: false,
            error: "خطا در ارتباط با سرور هنگام ثبت رسید.",
        };
    }
}