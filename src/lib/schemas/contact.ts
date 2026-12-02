import { z } from "zod";

export const contactSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "لطفاً نام و نام خانوادگی را وارد کنید.")
        .max(120, "نام واردشده بیش از حد طولانی است."),
    email: z.string().trim().email("لطفاً یک ایمیل معتبر وارد کنید."),
    phone: z
        .string()
        .trim()
        .max(25, "شماره تماس نامعتبر است.")
        .optional()
        .default(""),
    message: z
        .string()
        .trim()
        .min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد.")
        .max(3000, "متن پیام نمی‌تواند بیش از ۳۰۰۰ کاراکتر باشد."),
});

export type ContactFormValues = z.input<typeof contactSchema>;