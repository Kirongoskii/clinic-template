import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lavington Dental & Medical | Private Dental, Aesthetics & Family Medicine · Nairobi",
  description:
    "A premier private specialist dental, aesthetics and family medical studio on James Gichuru Road, Lavington, Nairobi. Same-day slots, transparent KSh pricing, SHA/SHIF and private insurance.",
  keywords: [
    "Lavington dentist",
    "Nairobi dental clinic",
    "clear aligners Nairobi",
    "executive health check Nairobi",
    "dermatology Lavington",
    "SHA SHIF dental Nairobi",
  ],
  openGraph: {
    title: "Lavington Dental & Medical — Private Care, Considered",
    description:
      "Specialist dental, aesthetics and family medicine in a calm, sunlit studio in Lavington, Nairobi.",
    type: "website",
    locale: "en_KE",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#FAFBF9] text-[#132622] antialiased selection:bg-[#C5A46D] selection:text-[#132622]">
        {children}
      </body>
    </html>
  );
}
