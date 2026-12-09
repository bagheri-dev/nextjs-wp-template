import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: siteConfig.ogImage, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const htmlLang = siteConfig.locale.split("_")[0] || "fa";

  return (
      <html
          lang={htmlLang}
          dir={siteConfig.dir}
          className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
      <body className="flex min-h-full flex-col">{children}</body>
      </html>
  );
}