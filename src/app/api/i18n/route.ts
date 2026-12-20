import { NextResponse } from "next/server";
import { getLocale, parseLocale, landingMessages, localeLabels } from "@/lib/i18n";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const fromQuery = parseLocale(url.searchParams.get("locale") || undefined);
  const fromCookie = await getLocale();
  const locale = url.searchParams.has("locale") ? fromQuery : fromCookie;

  return NextResponse.json({
    locale,
    labels: localeLabels,
    messages: landingMessages[locale],
  });
}
