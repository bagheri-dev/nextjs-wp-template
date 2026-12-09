import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

const RESULT_COOKIE = "zarinpal_callback_result";

interface ZarinpalResult {
    success?: string;
    status?: string;
    message?: string;
    order_id?: string;
    order_status?: string;
    authority?: string;
    gateway_status?: string;
    code?: string;
    ref_id?: string;
    card_pan?: string;
}

export const metadata: Metadata = {
    title: "نتیجه پرداخت",
    robots: { index: false, follow: false },
};

function decodeResult(raw?: string): ZarinpalResult | null {
    if (!raw) return null;
    try {
        return JSON.parse(
            Buffer.from(raw, "base64url").toString("utf8"),
        ) as ZarinpalResult;
    } catch {
        return null;
    }
}

async function PaymentResultContent() {
    const cookieStore = await cookies();
    const result = decodeResult(cookieStore.get(RESULT_COOKIE)?.value);

    if (!result) {
        return (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <h1 className="text-lg font-bold text-slate-900">
                    اطلاعات تراکنش یافت نشد
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    نشست پرداخت منقضی شده یا اطلاعاتی برای نمایش وجود ندارد.
                </p>
                <Link
                    href="/"
                    className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                    بازگشت به صفحه اصلی
                </Link>
            </div>
        );
    }

    const isSuccess =
        result.success === "true" ||
        result.success === "1" ||
        result.status === "success";

    return (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="text-center">
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                isSuccess
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
            }`}
        >
          {isSuccess ? "پرداخت موفق" : "پرداخت ناموفق"}
        </span>
                <h1 className="mt-4 text-xl font-extrabold text-slate-900">
                    {isSuccess
                        ? "سفارش شما با موفقیت ثبت شد"
                        : "تراکنش با خطا مواجه شد"}
                </h1>
                {result.message && (
                    <p className="mt-2 text-sm text-slate-600">{result.message}</p>
                )}
            </div>

            <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                {result.order_id && (
                    <div className="flex items-center justify-between">
                        <dt className="text-slate-500">شماره سفارش</dt>
                        <dd className="font-bold text-slate-900">{result.order_id}</dd>
                    </div>
                )}
                {result.ref_id && (
                    <div className="flex items-center justify-between">
                        <dt className="text-slate-500">کد پیگیری</dt>
                        <dd className="font-bold text-slate-900">{result.ref_id}</dd>
                    </div>
                )}
                {result.card_pan && (
                    <div className="flex items-center justify-between">
                        <dt className="text-slate-500">شماره کارت</dt>
                        <dd dir="ltr" className="font-mono text-slate-900">
                            {result.card_pan}
                        </dd>
                    </div>
                )}
            </dl>

            <div className="mt-6 flex justify-center">
                <Link
                    href="/"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                    بازگشت به صفحه اصلی
                </Link>
            </div>
        </div>
    );
}

export default function CallbackOrderResultPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
            <Suspense
                fallback={
                    <div className="h-64 w-full max-w-md animate-pulse rounded-2xl bg-slate-200" />
                }
            >
                <PaymentResultContent />
            </Suspense>
        </main>
    );
}