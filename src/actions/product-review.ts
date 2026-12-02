"use server";

import {
    productReviewSchema,
    type ProductReviewFormValues,
} from "@/lib/schemas/product-review";

export interface ProductReviewItem {
    id: number;
    reviewer: string;
    rating: number;
    date: string;
    reviewHtml: string;
}

export interface ProductReviewActionState {
    status: "idle" | "success" | "error";
    message: string;
}

interface WcStoreReviewRaw {
    id: number;
    reviewer: string;
    rating: number;
    date_created: string;
    review: string;
}

function formatPersianDate(dateString: string): string {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);
}

export async function getProductReviews(
    productId: number
): Promise<ProductReviewItem[]> {
    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!wpUrl) return [];

    try {
        const response = await fetch(
            `${wpUrl}/wp-json/wc/store/v1/products/reviews?product_id=${productId}&per_page=50`,
            {
                next: {
                    tags: ["wc", "product-reviews", `product-reviews-${productId}`],
                    revalidate: 300,
                },
                signal: AbortSignal.timeout(10000),
            }
        );

        if (!response.ok) return [];

        const data = (await response.json()) as WcStoreReviewRaw[];
        return data.map((item) => ({
            id: item.id,
            reviewer: item.reviewer,
            rating: item.rating || 5,
            date: formatPersianDate(item.date_created),
            reviewHtml: item.review,
        }));
    } catch {
        return [];
    }
}

export async function submitProductReview(
    values: ProductReviewFormValues
): Promise<ProductReviewActionState> {
    const parsed = productReviewSchema.safeParse(values);

    if (!parsed.success) {
        return {
            status: "error",
            message:
                parsed.error.issues[0]?.message || "اطلاعات واردشده نامعتبر است.",
        };
    }

    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!wpUrl) {
        return {
            status: "error",
            message: "خطا در پیکربندی سرور.",
        };
    }

    try {
        const response = await fetch(`${wpUrl}/wp-json/core/v1/product-reviews`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(parsed.data),
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok || !data?.success) {
            return {
                status: "error",
                message:
                    data?.message ||
                    "ثبت دیدگاه با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
            };
        }

        return {
            status: "success",
            message:
                "دیدگاه شما با موفقیت ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.",
        };
    } catch {
        return {
            status: "error",
            message: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
        };
    }
}