"use client";

import { useI18n } from "@/components/I18nProvider";
import { translateLanding, type LandingKey } from "@/lib/i18n/messages";

/** Landing/storefront copy from the shared messages file. */
export function useStoreT() {
  const { locale, t } = useI18n();
  return {
    locale,
    t,
    lt: (key: LandingKey) => translateLanding(locale, key),
  };
}
