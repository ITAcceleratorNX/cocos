import type { Metadata } from "next";
import { Montserrat, Onest } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { I18nServerProvider } from "@/components/I18nServerProvider";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

function appOrigin() {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  try {
    return new URL(raw || "https://cocos.kz");
  } catch {
    return new URL("https://cocos.kz");
  }
}

export const metadata: Metadata = {
  metadataBase: appOrigin(),
  title: {
    default: "CoCo’s — мягкая хлопковая защита для мамы",
    template: "%s · CoCo’s",
  },
  description:
    "Премиальные прокладки и послеродовые наборы CoCo’s из медицинского хлопка. Покупка на Kaspi.",

  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "CoCo’s — партнёрская программа",
    description: "Рекомендуй CoCo’s и получай % с покупок на Kaspi.",
    url: "/",
    siteName: "CoCo’s",
    locale: "ru_KZ",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale === "kk" ? "kk" : "ru"}>
      <body className={`${onest.variable} ${montserrat.variable} antialiased`}>
        <I18nServerProvider>
          <Analytics />
          {children}
        </I18nServerProvider>
      </body>
    </html>
  );
}

