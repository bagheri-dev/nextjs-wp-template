import { ImageResponse } from "next/og";
import { siteConfig } from "@/site.config";

export const alt = siteConfig.name;
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    height: "100%",
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    backgroundColor: "#020617",
                    backgroundImage:
                        "radial-gradient(circle at 25% 15%, rgba(56, 189, 248, 0.22), transparent 50%), radial-gradient(circle at 80% 85%, rgba(30, 50, 122, 0.35), transparent 55%)",
                    padding: "72px",
                    color: "#f8fafc",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "52px",
                            height: "52px",
                            borderRadius: "14px",
                            border: "1px solid rgba(255, 255, 255, 0.16)",
                            backgroundColor: "rgba(255, 255, 255, 0.06)",
                            fontSize: "20px",
                            fontWeight: 800,
                            color: "#ffffff",
                        }}
                    >
                        NW
                    </div>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "8px 18px",
                            borderRadius: "999px",
                            border: "1px solid rgba(56, 189, 248, 0.3)",
                            backgroundColor: "rgba(56, 189, 248, 0.12)",
                            fontSize: "18px",
                            fontWeight: 600,
                            color: "#7dd3fc",
                        }}
                    >
                        Next.js 16 + Headless WordPress
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "20px",
                        maxWidth: "960px",
                    }}
                >
                    <div
                        style={{
                            fontSize: "64px",
                            fontWeight: 800,
                            lineHeight: 1.15,
                            letterSpacing: "-0.02em",
                            color: "#ffffff",
                        }}
                    >
                        {siteConfig.name}
                    </div>
                    <div
                        style={{
                            fontSize: "28px",
                            lineHeight: 1.45,
                            color: "#94a3b8",
                        }}
                    >
                        {siteConfig.description}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                        paddingTop: "28px",
                        fontSize: "20px",
                        color: "#64748b",
                    }}
                >
                    <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
                    <span style={{ color: "#38bdf8", fontWeight: 600 }}>
            App Router • WooCommerce • Cache Components
          </span>
                </div>
            </div>
        ),
        {
            ...size,
        }
    );
}