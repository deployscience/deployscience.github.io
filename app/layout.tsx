import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import DotWaveCanvas from "@/components/DotWaveCanvas";

const siteUrl = "https://deployscience.com";
const title = "deployscience labs — research, accelerated.";
const description =
  "deployscience labs is a research lab focused on accelerating discovery through computation. we build systems that help researchers reason, verify, and move faster without sacrificing rigour.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "deployscience labs",
    type: "website",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "deployscience labs — research, accelerated.",
      },
      {
        url: "/og-square.png",
        width: 1200,
        height: 1200,
        alt: "deployscience labs — research, accelerated.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description:
      "systems that help researchers reason, verify, and move faster without sacrificing rigour.",
    images: [
      {
        url: "/twitter-image.png",
        alt: "deployscience labs — research, accelerated.",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="app-body">
        <DotWaveCanvas />
        <div className="app-shell">
          <Header />
          <main className="page-content">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
