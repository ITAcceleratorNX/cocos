import { cookies } from "next/headers";
import {
  defaultLocale,
  locales,
  translate,
  type Locale,
  type MessageKey,
} from "./messages";

export const LOCALE_COOKIE = "cocos_locale";

export {
  defaultLocale,
  localeLabels,
  locales,
  messages,
  landingMessages,
  translate,
  translateLanding,
  type Locale,
  type MessageKey,
  type LandingKey,
} from "./messages";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function parseLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/** Server Components / Route Handlers */
export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  return parseLocale(jar.get(LOCALE_COOKIE)?.value);
}

export async function createTranslator() {
  const locale = await getLocale();
  return {
    locale,
    t: (key: MessageKey, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
  };
}
