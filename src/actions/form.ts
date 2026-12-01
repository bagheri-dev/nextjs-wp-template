"use server";

import { z } from "zod";

const contactFormSchema = z.object({
    name: z.string().trim().min(2, "نام باید حداقل ۲ کاراکتر باشد"),
    email: z.email("ایمیل وارد شده معتبر نیست"),
    phone: z.string().trim().optional(),
    message: z.string().trim().min(10, "پیام باید حداقل ۱۰ کاراکتر باشد"),
});

export interface ContactActionState {
    success: boolean;
    message: string;
    errors?: Record<string, string[]>;
}

export async function submitContactForm(
    _prevState: ContactActionState,
    formData: FormData
): Promise<ContactActionState> {
    const rawData = {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone") || undefined,
        message: formData.get("message"),
    };

    const parsed = contactFormSchema.safeParse(rawData);

    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] || "form");
            if (!fieldErrors[key]) {
                fieldErrors[key] = [];
            }
            fieldErrors[key].push(issue.message);
        }

        return {
            success: false,
            message: "لطفاً خطاهای فرم را برطرف کنید",
            errors: fieldErrors,
        };
    }

    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!wpUrl) {
        return {
            success: false,
            message: "تنظیمات سرور ناقص است",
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
        });

        if (!response.ok) {
            return {
                success: false,
                message: "خطا در ارسال پیام، لطفاً دوباره تلاش کنید",
            };
        }

        return {
            success: true,
            message: "پیام شما با موفقیت ارسال شد",
        };
    } catch {
        return {
            success: false,
            message: "عدم امکان برقراری ارتباط با سرور",
        };
    }
}