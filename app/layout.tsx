import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import DotWaveCanvas from "@/components/DotWaveCanvas";

export const metadata: Metadata = {
  title: "deployscience labs | research, accelerated.",
  description: "research, accelerated.",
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
