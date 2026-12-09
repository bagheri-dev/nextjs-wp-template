const features = [
    {
        title: "Cache Components & Revalidation",
        description:
            "Instant tag-based cache invalidation triggered directly from WordPress posts, products, menus, and comments.",
        badge: "Next.js 16",
    },
    {
        title: "WooCommerce Store API",
        description:
            "Typed product catalog, category queries, cart actions, and resilient multi-step Unicode slug resolution.",
        badge: "Commerce",
    },
    {
        title: "Type-Safe Server Actions",
        description:
            "Centralized Zod v4 validation schemas paired with Server Actions for contact forms, blog comments, and reviews.",
        badge: "React 19",
    },
    {
        title: "Headless Core WP Plugin",
        description:
            "Lightweight custom plugin exposing featured images, ACF fields, taxonomies, rate-limited endpoints, and webhooks.",
        badge: "WordPress",
    },
    {
        title: "Unified SEO Metadata",
        description:
            "Seamless metadata bridge for Rank Math and Yoast SEO alongside dynamic sitemap.xml and robots.txt generation.",
        badge: "SEO",
    },
    {
        title: "Optimized Media Pipeline",
        description:
            "Pre-configured AVIF/WebP image optimization with automatic remote pattern detection and local development support.",
        badge: "Performance",
    },
];

const setupSteps = [
    {
        step: "01",
        title: "Configure Environment",
        detail: "Set WORDPRESS_URL and REVALIDATE_SECRET inside .env.local.",
    },
    {
        step: "02",
        title: "Activate Headless Core",
        detail: "Install wp-plugin/headless-core in WordPress and save permalinks.",
    },
    {
        step: "03",
        title: "Ship Production Routes",
        detail: "Build pages on top of src/lib/wp, src/lib/wc, and src/actions.",
    },
];

export default function HomePage() {
    return (
        <div
            dir="ltr"
            className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 selection:bg-sky-400/30 selection:text-sky-200"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.18),transparent)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,#000_70%,transparent_100%)]"
            />

            <header className="relative z-10 border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold tracking-tight text-white">
              NW
            </span>
                        <span className="text-sm font-semibold tracking-tight text-white">
              WP Next Starter
            </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Production Ready
            </span>
                    </div>
                </div>
            </header>

            <main className="relative z-10">
                <section className="mx-auto max-w-6xl px-6 pt-20 pb-20 sm:pt-28 sm:pb-24">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-8 inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 shadow-2xl shadow-sky-950/40 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5">
                                <svg
                                    className="h-6 w-6 text-white"
                                    viewBox="0 0 180 180"
                                    fill="none"
                                    aria-label="Next.js"
                                >
                                    <mask
                                        id="nextjs-mask"
                                        style={{ maskType: "alpha" }}
                                        maskUnits="userSpaceOnUse"
                                        x="0"
                                        y="0"
                                        width="180"
                                        height="180"
                                    >
                                        <circle cx="90" cy="90" r="90" fill="black" />
                                    </mask>
                                    <g mask="url(#nextjs-mask)">
                                        <circle
                                            cx="90"
                                            cy="90"
                                            r="87"
                                            fill="black"
                                            stroke="white"
                                            strokeWidth="6"
                                        />
                                        <path
                                            d="M149.508 157.52L69.142 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.165 149.508 157.52Z"
                                            fill="url(#nextjs-grad-1)"
                                        />
                                        <rect
                                            x="115"
                                            y="54"
                                            width="12"
                                            height="72"
                                            fill="url(#nextjs-grad-2)"
                                        />
                                    </g>
                                    <defs>
                                        <linearGradient
                                            id="nextjs-grad-1"
                                            x1="109"
                                            y1="116.5"
                                            x2="144.5"
                                            y2="160.5"
                                            gradientUnits="userSpaceOnUse"
                                        >
                                            <stop stopColor="white" />
                                            <stop offset="1" stopColor="white" stopOpacity="0" />
                                        </linearGradient>
                                        <linearGradient
                                            id="nextjs-grad-2"
                                            x1="121"
                                            y1="54"
                                            x2="120.799"
                                            y2="106.875"
                                            gradientUnits="userSpaceOnUse"
                                        >
                                            <stop stopColor="white" />
                                            <stop offset="1" stopColor="white" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <span className="text-sm font-semibold text-white">
                  Next.js 16
                </span>
                            </div>

                            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/5 text-xs font-bold text-sky-400">
                +
              </span>

                            <div className="flex items-center gap-2.5">
                                <svg
                                    className="h-6 w-6 text-sky-400"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-label="WordPress"
                                >
                                    <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 1.5c4.687 0 8.5 3.813 8.5 8.5 0 1.462-.372 2.838-1.026 4.041l-2.83-7.757c.473-.025.9-.074.9-.074.424-.05.374-.673-.05-.648 0 0-1.273.1-2.096.1-.773 0-2.071-.1-2.071-.1-.424-.025-.474.623-.05.648 0 0 .401.049.825.074l1.224 3.354-1.72 5.157-2.86-8.511c.474-.025.9-.074.9-.074.424-.05.374-.673-.05-.648 0 0-1.273.1-2.096.1-.148 0-.321-.004-.503-.01A8.486 8.486 0 0 1 12 3.5zM3.5 12c0-1.233.265-2.404.738-3.462l4.067 11.142A8.504 8.504 0 0 1 3.5 12zm8.647 1.387l2.574 7.058a8.497 8.497 0 0 1-5.236-.056l2.662-7.002zm5.16 5.993l2.144-6.201c.4-.999.534-1.797.534-2.509 0-.258-.017-.497-.048-.72A8.458 8.458 0 0 1 20.5 12c0 3.095-1.663 5.806-4.143 7.292l.95-2.912z" />
                                </svg>
                                <span className="text-sm font-semibold text-white">
                  WordPress
                </span>
                            </div>
                        </div>

                        <h1 className="bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
                            Headless WordPress, Engineered for Speed.
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
                            A production-grade starter architecture uniting Next.js App Router,
                            React 19 Server Actions, and Cache Components with WordPress REST
                            and WooCommerce Store APIs.
                        </p>

                        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <a
                                href="#architecture"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-200 sm:w-auto"
                            >
                                <span>Explore Architecture</span>
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </a>

                            <a
                                href="#quickstart"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10 sm:w-auto"
                            >
                                <span>Quick Start Guide</span>
                            </a>
                        </div>
                    </div>

                    <div className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/50 backdrop-blur-sm">
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                            </div>
                            <span className="font-mono text-xs text-slate-500">
                .env.local
              </span>
                        </div>
                        <div className="grid gap-1.5 p-5 font-mono text-xs leading-6 sm:text-sm">
                            <p className="text-slate-300">
                                <span className="text-sky-400">WORDPRESS_URL</span>=
                                <span className="text-emerald-300">
                  https://cms.yourdomain.com
                </span>
                            </p>
                            <p className="text-slate-300">
                                <span className="text-sky-400">NEXT_PUBLIC_SITE_URL</span>=
                                <span className="text-emerald-300">
                  https://yourdomain.com
                </span>
                            </p>
                            <p className="text-slate-300">
                                <span className="text-sky-400">REVALIDATE_SECRET</span>=
                                <span className="text-amber-300">your-webhook-secret</span>
                            </p>
                            <p className="text-slate-300">
                                <span className="text-sky-400">WP_ADMIN_USERNAME</span>=
                                <span className="text-amber-300">your-wp-admin-user</span>
                            </p>
                            <p className="text-slate-300">
                                <span className="text-sky-400">WP_APPLICATION_PASSWORD</span>=
                                <span className="text-amber-300">
                  xxxx xxxx xxxx xxxx xxxx xxxx
                </span>
                            </p>
                        </div>
                    </div>
                </section>

                <section
                    id="architecture"
                    className="border-t border-white/10 bg-slate-950/60 py-20 sm:py-24"
                >
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="max-w-2xl">
              <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">
                Core Capabilities
              </span>
                            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Built for real-world content and commerce workloads
                            </h2>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="group rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-sky-400/30 hover:bg-white/[0.04]"
                                >
                  <span className="inline-flex rounded-md border border-sky-400/20 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                    {feature.badge}
                  </span>
                                    <h3 className="mt-4 text-base font-semibold text-white">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="quickstart"
                    className="border-t border-white/10 py-20 sm:py-24"
                >
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-8 sm:p-12">
                            <div className="max-w-xl">
                <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">
                  Quick Start
                </span>
                                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                    From clone to production in three steps
                                </h2>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                                {setupSteps.map((item) => (
                                    <div
                                        key={item.step}
                                        className="rounded-2xl border border-white/10 bg-slate-950/70 p-6"
                                    >
                    <span className="font-mono text-xs font-bold text-sky-400">
                      STEP {item.step}
                    </span>
                                        <h3 className="mt-3 text-base font-semibold text-white">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                                            {item.detail}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="relative z-10 border-t border-white/10 py-8">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row">
                    <p>Next.js 16 + Headless WordPress Starter Template</p>
                    <p>Server-Rendered • Zero Client JavaScript on Landing</p>
                </div>
            </footer>
        </div>
    );
}