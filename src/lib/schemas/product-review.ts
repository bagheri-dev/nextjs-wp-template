import { z } from "zod";

export const productReviewSchema = z.object({
    productId: z.number().int().positive(),
    authorName: z
        .string()
        .trim()
        .min(2, "لطفاً نام خود را وارد کنید.")
        .max(120, "نام واردشده بیش از حد طولانی است."),
    authorEmail: z.string().trim().email("لطفاً یک ایمیل معتبر وارد کنید."),
    rating: z.number().int().min(1).max(5),
    content: z
        .string()
        .trim()
        .min(5, "متن دیدگاه باید حداقل ۵ کاراکتر باشد.")
        .max(2000, "متن دیدگاه نمی‌تواند بیش از ۲۰۰۰ کاراکتر باشد."),
});

export type ProductReviewFormValues = z.infer<typeof productReviewSchema>;