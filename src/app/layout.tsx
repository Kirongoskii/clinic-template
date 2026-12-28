import type { Metadata } from "next";
import { Fraunces, Figtree } from "next/font/google";
import "./globals.css";

const instrumentSerif = Fraunces({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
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
    <html lang="en" className={`${instrumentSerif.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-[#FBF7F0] text-[#163E39] antialiased selection:bg-[#F0B49A] selection:text-[#163E39]">
        {children}
      </body>
    </html>
  );
}
