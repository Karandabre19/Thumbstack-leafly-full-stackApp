import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";

import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Instrument Serif ships a single weight, which is exactly what display type
// needs — no weight axis to misuse.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — ${APP_TAGLINE}`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Organize your books, track your reading progress, and build lasting reading habits — all in one beautiful space.",
  applicationName: APP_NAME,
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0A0F1A",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // `dark` activates shadcn's dark: utilities — the palette itself lives on
      // :root in globals.css. data-scroll-behavior is required in Next 16,
      // which no longer manages scroll-behavior during navigation on its own.
      className={`dark ${geistSans.variable} ${instrumentSerif.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
