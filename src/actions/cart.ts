"use server";

import { cookies, headers } from "next/headers";
import { z } from "zod";
import { wcCart } from "@/lib/wc/cart";
import type { WcCart } from "@/lib/wc/types";

const CART_TOKEN_COOKIE = "wc_cart_token";
const CART_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

const addItemSchema = z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().min(1).default(1),
});

const updateItemSchema = z.object({
    itemKey: z.string().min(1),
    quantity: z.number().int().min(1),
});

const removeItemSchema = z.object({
    itemKey: z.string().min(1),
});

export type CartActionResult =
    | { success: true; cart: WcCart }
    | { success: false; error: string };

async function isHttpsRequest(): Promise<boolean> {
    const headerStore = await headers();
    const forwardedProto = headerStore.get("x-forwarded-proto");
    if (forwardedProto) {
        return forwardedProto.split(",")[0]?.trim() === "https";
    }

    const origin = headerStore.get("origin") || headerStore.get("referer");
    if (origin) {
        return origin.startsWith("https://");
    }

    return (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");
}

async function getCartToken(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(CART_TOKEN_COOKIE)?.value;
}

async function saveCartToken(token: string | null): Promise<void> {
    if (!token) return;
    try {
        const [cookieStore, secure] = await Promise.all([
            cookies(),
            isHttpsRequest(),
        ]);
        cookieStore.set(CART_TOKEN_COOKIE, token, {
            httpOnly: true,
            sameSite: "lax",
            secure,
            path: "/",
            maxAge: CART_TOKEN_MAX_AGE,
        });
    } catch {
        return;
    }
}

async function ensureCartToken(): Promise<string> {
    const existingToken = await getCartToken();
    if (existingToken) {
        return existingToken;
    }

    const { cartToken } = await wcCart.get();
    if (!cartToken) {
        throw new Error("دریافت شناسه سبد خرید از سرور ناموفق بود");
    }

    await saveCartToken(cartToken);
    return cartToken;
}

export async function getCartAction(): Promise<CartActionResult> {
    try {
        const token = await getCartToken();
        const { cart, cartToken } = await wcCart.get(token);
        await saveCartToken(cartToken);
        return { success: true, cart };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : "خطا در دریافت سبد خرید",
        };
    }
}

export async function addToCartAction(
    productId: number,
    quantity = 1,
): Promise<CartActionResult> {
    const parsed = addItemSchema.safeParse({ productId, quantity });
    if (!parsed.success) {
        return { success: false, error: "اطلاعات محصول یا تعداد نامعتبر است" };
    }

    try {
        const token = await ensureCartToken();
        const { cart, cartToken } = await wcCart.addItem(
            parsed.data.productId,
            parsed.data.quantity,
            token,
        );
        await saveCartToken(cartToken ?? token);
        return { success: true, cart };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error ? error.message : "خطا در افزودن به سبد خرید",
        };
    }
}

export async function updateCartItemAction(
    itemKey: string,
    quantity: number,
): Promise<CartActionResult> {
    const parsed = updateItemSchema.safeParse({ itemKey, quantity });
    if (!parsed.success) {
        return { success: false, error: "اطلاعات آیتم یا تعداد نامعتبر است" };
    }

    try {
        const token = await getCartToken();
        if (!token) {
            return { success: false, error: "سبد خرید یافت نشد" };
        }

        const { cart, cartToken } = await wcCart.updateItem(
            parsed.data.itemKey,
            parsed.data.quantity,
            token,
        );
        await saveCartToken(cartToken);
        return { success: true, cart };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error ? error.message : "خطا در به‌روزرسانی سبد خرید",
        };
    }
}

export async function removeCartItemAction(
    itemKey: string,
): Promise<CartActionResult> {
    const parsed = removeItemSchema.safeParse({ itemKey });
    if (!parsed.success) {
        return { success: false, error: "شناسه آیتم نامعتبر است" };
    }

    try {
        const token = await getCartToken();
        if (!token) {
            return { success: false, error: "سبد خرید یافت نشد" };
        }

        const { cart, cartToken } = await wcCart.removeItem(
            parsed.data.itemKey,
            token,
        );
        await saveCartToken(cartToken);
        return { success: true, cart };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error ? error.message : "خطا در حذف آیتم از سبد خرید",
        };
    }
}