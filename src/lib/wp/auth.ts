import { cookies, headers } from "next/headers";

export const AUTH_COOKIE_NAME = "wp_jwt_token";
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export interface AuthUser {
    id: number;
    username: string;
    name: string;
    firstName: string;
    lastName: string;
    email: string;
}

interface JwtTokenResponse {
    token: string;
    user_email: string;
    user_nicename: string;
    user_display_name: string;
}

interface WpMeResponse {
    id: number;
    username?: string;
    slug?: string;
    name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
}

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

function getWpUrl(): string {
    const url = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!url) {
        throw new Error("WORDPRESS_URL تنظیم نشده است.");
    }
    return url;
}

function stripHtml(text: string): string {
    return text.replace(/<[^>]*>/g, "").trim();
}

export async function getAuthToken(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(AUTH_COOKIE_NAME)?.value;
}

export async function setAuthToken(token: string): Promise<void> {
    const [cookieStore, secure] = await Promise.all([
        cookies(),
        isHttpsRequest(),
    ]);
    cookieStore.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: AUTH_COOKIE_MAX_AGE,
    });
}

export async function clearAuthToken(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function wpLogin(
    username: string,
    password: string,
): Promise<JwtTokenResponse> {
    const response = await fetch(`${getWpUrl()}/wp-json/jwt-auth/v1/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.token) {
        const rawMsg =
            typeof data?.message === "string"
                ? stripHtml(data.message)
                : "نام کاربری یا رمز عبور اشتباه است.";
        throw new Error(rawMsg);
    }

    return data as JwtTokenResponse;
}

export async function wpRegisterCustomer(input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}): Promise<void> {
    const wpUser = process.env.WP_ADMIN_USERNAME;
    const wpAppPassword = process.env.WP_APPLICATION_PASSWORD;

    if (!wpUser || !wpAppPassword) {
        throw new Error("خطا در پیکربندی احراز هویت سرور.");
    }

    const authHeader = `Basic ${Buffer.from(`${wpUser}:${wpAppPassword}`).toString("base64")}`;

    const response = await fetch(`${getWpUrl()}/wp-json/wp/v2/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: authHeader,
        },
        body: JSON.stringify({
            username: input.email,
            email: input.email,
            password: input.password,
            first_name: input.firstName,
            last_name: input.lastName,
            name: `${input.firstName} ${input.lastName}`,
            roles: ["customer"],
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        if (
            data?.code === "existing_user_email" ||
            data?.code === "existing_user_login"
        ) {
            throw new Error("حساب کاربری با این ایمیل قبلاً ثبت شده است.");
        }
        const rawMsg =
            typeof data?.message === "string"
                ? stripHtml(data.message)
                : "خطا در ایجاد حساب کاربری.";
        throw new Error(rawMsg);
    }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
    const token = await getAuthToken();
    if (!token) return null;

    try {
        const response = await fetch(
            `${getWpUrl()}/wp-json/wp/v2/users/me?context=edit`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
                signal: AbortSignal.timeout(8000),
            },
        );

        if (!response.ok) {
            return null;
        }

        const data = (await response.json()) as WpMeResponse;

        return {
            id: data.id,
            username: data.username || data.slug || "",
            name: data.name || "",
            firstName: data.first_name || "",
            lastName: data.last_name || "",
            email: data.email || "",
        };
    } catch {
        return null;
    }
}