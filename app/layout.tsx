import type { Metadata, Viewport } from "next";
import { Google_Sans, Micro_5, Oswald, Rubik_Spray_Paint } from "next/font/google";
import "./globals.css";

const micro5 = Micro_5({
  variable: "--font-micro-5",
  subsets: ["latin"],
  weight: "400",
});

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  adjustFontFallback: false,
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const rubikSprayPaint = Rubik_Spray_Paint({
  variable: "--font-rubik-spray-paint",
  subsets: ["latin"],
  weight: "400",
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://sas-ashen.vercel.app").replace(/\/$/, "");
const siteTitle = "Students Against Surveillance | S.A.S.";
const siteDescription = "Students Against Surveillance (S.A.S.) is a youth-led organization in the Inland Empire, California, challenging automated license plate readers (ALPRs) and related surveillance technologies.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | Students Against Surveillance",
  },
  description: siteDescription,
  applicationName: "Students Against Surveillance",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Students Against Surveillance",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

const organizationData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Students Against Surveillance",
  alternateName: "S.A.S.",
  url: siteUrl,
  description: siteDescription,
  areaServed: "Inland Empire, California",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${micro5.variable} ${googleSans.variable} ${oswald.variable} ${rubikSprayPaint.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }} />
        {children}
      </body>
    </html>
  );
}
