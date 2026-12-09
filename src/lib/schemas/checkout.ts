import { z } from "zod";

export const checkoutSchema = z.object({
    firstName: z.string().trim().min(2, "نام باید حداقل ۲ کاراکتر باشد."),
    lastName: z.string().trim().min(2, "نام خانوادگی باید حداقل ۲ کاراکتر باشد."),
    address: z.string().trim().min(5, "آدرس کامل الزامی است."),
    city: z.string().trim().min(2, "نام شهر الزامی است."),
    state: z.string().trim().min(2, "نام استان الزامی است."),
    postcode: z
        .string()
        .trim()
        .regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد."),
    email: z.string().trim().email("ایمیل واردشده معتبر نیست."),
    phone: z
        .string()
        .trim()
        .regex(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد."),
    paymentMethod: z.string().trim().min(1, "انتخاب روش پرداخت الزامی است."),
    customerNote: z.string().trim().max(500).optional().default(""),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;