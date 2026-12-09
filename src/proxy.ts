import { NextResponse, type NextRequest } from "next/server";
import { getPublicOrigin } from "@/lib/origin";

const AUTH_COOKIE_NAME = "wp_jwt_token";
const AUTH_ROUTES = ["/login", "/register"];
const PROTECTED_ROUTES = ["/profile"];

function isJwtValid(token: string): boolean {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return false;

        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(
            base64.length + ((4 - (base64.length % 4)) % 4),
            "=",
        );
        const payload = JSON.parse(atob(padded)) as { exp?: number };

        if (typeof payload.exp === "number") {
            return payload.exp * 1000 > Date.now();
        }

        return true;
    } catch {
        return false;
    }
}

function matchesRoute(pathname: string, routes: string[]): boolean {
    return routes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`),
    );
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const hasValidToken = Boolean(token && isJwtValid(token));

    const isAuthRoute = matchesRoute(pathname, AUTH_ROUTES);
    const isProtectedRoute = matchesRoute(pathname, PROTECTED_ROUTES);
    const publicOrigin = getPublicOrigin(request);

    if (isAuthRoute && hasValidToken) {
        return NextResponse.redirect(new URL("/profile", publicOrigin));
    }

    if (isProtectedRoute && !hasValidToken) {
        const loginUrl = new URL("/login", publicOrigin);
        loginUrl.searchParams.set("next", pathname);
        const response = NextResponse.redirect(loginUrl);
        if (token) {
            response.cookies.delete(AUTH_COOKIE_NAME);
        }
        return response;
    }

    const response = NextResponse.next();
    if (token && !hasValidToken) {
        response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
}

export const config = {
    matcher: ["/login", "/register", "/profile/:path*"],
};