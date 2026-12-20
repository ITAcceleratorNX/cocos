"use client";

import { localeLabels, locales, type Locale } from "@/lib/i18n/messages";
import { useI18n } from "@/components/I18nProvider";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, pending, t } = useI18n();

  return (
    <div
      className={`lang-switch ${className}`.trim()}
      role="group"
      aria-label={t("lang_label")}
    >
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          className={`lang-switch__btn ${locale === code ? "is-active" : ""}`}
          disabled={pending}
          aria-pressed={locale === code}
          onClick={() => setLocale(code as Locale)}
        >
          {localeLabels[code]}
        </button>
      ))}
    </div>
  );
}
