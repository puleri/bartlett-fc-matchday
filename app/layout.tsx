import type { Metadata, Viewport } from "next";
import { Jura } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const jura = Jura({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jura",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "Inside Bartlett FC | Matchday Hub",
    template: "%s | Inside Bartlett FC",
  },
  description:
    "Bartlett FC fixtures, kickoff details, and live RATS league standings—all in one matchday hub.",
  applicationName: "Inside Bartlett FC",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Inside Bartlett FC",
    title: "Inside Bartlett FC | Matchday Hub",
    description: "The next fixture, full schedule, and live league table for Bartlett FC.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Bartlett FC Matchday Desk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inside Bartlett FC | Matchday Hub",
    description: "The next fixture, full schedule, and live league table for Bartlett FC.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/bartlett-fc-coat-of-arms.svg",
    apple: "/bartlett-fc-coat-of-arms.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#F2EDDE",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={jura.variable}>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}

function getMetadataBase() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const value = configuredUrl || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

  try {
    return new URL(value);
  } catch {
    return new URL("http://localhost:3000");
  }
}
