import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/providers/LanguageProvider";
import "./marketing.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://flowfi.id";

export const metadata: Metadata = {
  title: {
    default: "FlowFi — Know Where Your Money Goes",
    template: "%s | FlowFi",
  },
  description:
    "Personal finance tracking for young Indonesian professionals. Track spending, set savings goals, and manage money without complicated spreadsheets. Free during beta.",
  keywords: [
    "personal finance Indonesia",
    "budgeting app Indonesia",
    "aplikasi keuangan pribadi",
    "aplikasi budgeting",
    "expense tracker",
    "savings goals",
  ],
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "FlowFi",
    title: "FlowFi — Know Where Your Money Goes",
    description:
      "Track spending, set savings goals, and manage money without complicated spreadsheets. Free during beta.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowFi — Know Where Your Money Goes",
    description:
      "Track spending, set savings goals, and manage money without complicated spreadsheets. Free during beta.",
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "FlowFi",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description:
    "Personal finance tracking for young Indonesian professionals. Track spending, set savings goals, and manage money.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "IDR",
  },
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <div
          className={`${inter.variable} marketing-theme min-h-screen bg-background text-foreground antialiased`}
        >
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
            }}
          />
          {children}
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}
