"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
    clearAuthToken,
    setAuthToken,
    wpLogin,
    wpRegisterCustomer,
} from "@/lib/wp/auth";
import {
    loginSchema,
    registerSchema,
    type LoginFormValues,
    type RegisterFormValues,
} from "@/lib/schemas/auth";

export type AuthActionResult =
    | { success: true }
    | { success: false; error: string };

export async function loginAction(
    values: LoginFormValues,
): Promise<AuthActionResult> {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "اطلاعات واردشده نامعتبر است.",
        };
    }

    try {
        const data = await wpLogin(parsed.data.username, parsed.data.password);
        await setAuthToken(data.token);
        revalidatePath("/", "layout");
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error ? error.message : "خطا در ورود به حساب کاربری.",
        };
    }
}

export async function registerAction(
    values: RegisterFormValues,
): Promise<AuthActionResult> {
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "اطلاعات واردشده نامعتبر است.",
        };
    }

    try {
        await wpRegisterCustomer({
            firstName: parsed.data.firstName,
            lastName: parsed.data.lastName,
            email: parsed.data.email,
            password: parsed.data.password,
        });

        const loginData = await wpLogin(parsed.data.email, parsed.data.password);
        await setAuthToken(loginData.token);
        revalidatePath("/", "layout");
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error:
                error instanceof Error ? error.message : "خطا در ثبت‌نام حساب کاربری.",
        };
    }
}

export async function logoutAction(): Promise<void> {
    await clearAuthToken();
    revalidatePath("/", "layout");
    redirect("/login");
}