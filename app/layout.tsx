import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sonora — All your music. 7 MB of RAM.",
  description:
    "Sonora is a lightweight desktop music player that runs in 7 MB of RAM. Colors pulled from every cover, word-by-word lyrics, 14 cinema styles and 30 player looks.",
  keywords: [
    "Sonora",
    "music player",
    "desktop app",
    "lightweight",
    "lyrics",
    "7 MB",
  ],
  openGraph: {
    title: "Sonora — All your music. 7 MB of RAM.",
    description:
      "A lightweight desktop music player in 7 MB of RAM. Colors from every cover, word-by-word lyrics, 14 cinema styles, 30 player looks.",
    type: "website",
    siteName: "Sonora",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sonora — All your music. 7 MB of RAM.",
    description:
      "A lightweight desktop music player in 7 MB of RAM.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050507",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${instrumentSerif.variable} bg-background`}
    >
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
