import type { Metadata } from "next";
import {
  Inter,
  Fraunces,
  Yatra_One,
  Noto_Serif_Devanagari,
  Cormorant_Garamond,
  Noto_Sans_Bengali,
  Noto_Sans_Telugu,
  Noto_Sans_Tamil,
  Noto_Sans_Gujarati,
  Noto_Sans_Kannada,
  Noto_Sans_Oriya,
  Noto_Sans_Malayalam,
  Noto_Sans_Gurmukhi,
  Noto_Naskh_Arabic,
  Noto_Sans_Ol_Chiki,
  Noto_Sans_Meetei_Mayek,
} from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const yatra = Yatra_One({
  variable: "--font-yatra",
  subsets: ["devanagari", "latin"],
  weight: "400",
  display: "swap",
});

const deva = Noto_Serif_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const fBn = Noto_Sans_Bengali({ variable: "--font-bn", subsets: ["bengali"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fTe = Noto_Sans_Telugu({ variable: "--font-te", subsets: ["telugu"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fTa = Noto_Sans_Tamil({ variable: "--font-ta", subsets: ["tamil"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fGu = Noto_Sans_Gujarati({ variable: "--font-gu", subsets: ["gujarati"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fKn = Noto_Sans_Kannada({ variable: "--font-kn", subsets: ["kannada"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fOr = Noto_Sans_Oriya({ variable: "--font-or", subsets: ["oriya"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fMl = Noto_Sans_Malayalam({ variable: "--font-ml", subsets: ["malayalam"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fPa = Noto_Sans_Gurmukhi({ variable: "--font-pa", subsets: ["gurmukhi"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fAr = Noto_Naskh_Arabic({ variable: "--font-ar", subsets: ["arabic"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fSat = Noto_Sans_Ol_Chiki({ variable: "--font-sat", subsets: ["ol-chiki"], weight: ["400", "600", "700"], display: "swap", preload: false });
const fMni = Noto_Sans_Meetei_Mayek({ variable: "--font-mni", subsets: ["meetei-mayek"], weight: ["400", "600", "700"], display: "swap", preload: false });
const scriptFonts = [fBn, fTe, fTa, fGu, fKn, fOr, fMl, fPa, fAr, fSat, fMni].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "वंशम — अपनी वंशावली सहेजिए",
  description:
    "परिवार के इतिहास और रिश्तों को सहेजने वाला वंशावली मंच — Vansham, the family legacy registry.",
};

import QueryProvider from "@/providers/QueryProvider";
import { I18nProvider } from "@/providers/I18nProvider";
import { Toaster } from "@/components/ui/sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${fraunces.variable} ${yatra.variable} ${deva.variable} ${cormorant.variable} ${scriptFonts} antialiased font-sans`}
      >
        <QueryProvider>
          <I18nProvider>
            <TooltipProvider>
              <main className="min-h-full">{children}</main>
              <Toaster />
            </TooltipProvider>
          </I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
