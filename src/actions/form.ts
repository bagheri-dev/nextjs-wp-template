"use server";

import {
    contactSchema,
    type ContactFormValues,
} from "@/lib/schemas/contact";

export interface ContactFormState {
    status: "idle" | "success" | "error";
    message: string;
}

export async function submitContactForm(
    values: ContactFormValues
): Promise<ContactFormState> {
    const parsed = contactSchema.safeParse(values);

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
        const response = await fetch(`${wpUrl}/wp-json/core/v1/contact`, {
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
                    data?.message || "ارسال پیام با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
            };
        }

        return {
            status: "success",
            message:
                "پیام شما با موفقیت ثبت شد. کارشناسان ما به‌زودی با شما تماس می‌گیرند.",
        };
    } catch {
        return {
            status: "error",
            message: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
        };
    }
}