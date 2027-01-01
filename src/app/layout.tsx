import type { Metadata } from "next";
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
  title: "League of Legends Mouse Settings for Wrist Flick | Rift Wrist",
  description:
    "League of Legends DPI and mouse settings for wrist-flick players. Turn pointer acceleration off, start at 1600 DPI, and keep mouse speed at 50.",
  keywords: [
    "League of Legends mouse settings",
    "LoL DPI",
    "wrist flick",
    "disable mouse acceleration",
    "League mouse speed",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
