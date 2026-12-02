import { z } from "zod";

export const commentSchema = z.object({
    postId: z.number().int().positive(),
    authorName: z
        .string()
        .trim()
        .min(2, "لطفاً نام خود را وارد کنید.")
        .max(120, "نام واردشده بیش از حد طولانی است."),
    authorEmail: z.string().trim().email("لطفاً یک ایمیل معتبر وارد کنید."),
    content: z
        .string()
        .trim()
        .min(5, "متن دیدگاه باید حداقل ۵ کاراکتر باشد.")
        .max(2000, "متن دیدگاه نمی‌تواند بیش از ۲۰۰۰ کاراکتر باشد."),
});

export type CommentFormValues = z.infer<typeof commentSchema>;