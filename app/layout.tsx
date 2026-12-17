import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/content";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});
const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: "Evergreen Pest Control & Cleaning Services | Dubai & Sharjah, UAE",
  description:
    "Evergreen Pest Control & Cleaning Services — fast, eco-conscious pest control for homes and businesses across Dubai and Sharjah. Cockroaches, bed bugs, termites, rodents and more. Call 04 346 2102.",
  keywords: ["pest control Dubai", "pest control UAE", "cockroach control", "bed bugs Dubai", "termite treatment", "cleaning services Dubai"],
  openGraph: {
    title: "Evergreen Pest Control & Cleaning Services",
    description: "Pests out. Peace in. Pest control & cleaning across Dubai and Sharjah.",
    type: "website",
    locale: "en_AE",
  },
  icons: { icon: "/img/logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#dcf6e6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("theme");if(!t&&matchMedia("(prefers-color-scheme: dark)").matches)t="dark";if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
