import { z } from "zod";

export const loginSchema = z.object({
    username: z.string().trim().min(1, "نام کاربری یا ایمیل الزامی است."),
    password: z.string().min(1, "رمز عبور الزامی است."),
});

export const registerSchema = z.object({
    firstName: z.string().trim().min(2, "نام باید حداقل ۲ کاراکتر باشد."),
    lastName: z.string().trim().min(2, "نام خانوادگی باید حداقل ۲ کاراکتر باشد."),
    email: z.string().trim().email("ایمیل واردشده معتبر نیست."),
    password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;