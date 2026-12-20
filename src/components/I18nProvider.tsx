"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  defaultLocale,
  translate,
  type Locale,
  type MessageKey,
} from "@/lib/i18n/messages";

type I18nCtx = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  pending: boolean;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale || defaultLocale);
  const [pending, startTransition] = useTransition();

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      document.documentElement.lang = next === "kk" ? "kk" : "ru";
      startTransition(async () => {
        await fetch("/api/locale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: next }),
        });
        router.refresh();
      });
    },
    [router],
  );

  const value = useMemo<I18nCtx>(
    () => ({
      locale,
      setLocale,
      pending,
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale, setLocale, pending],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    // Fallback for components rendered outside provider (shouldn't happen)
    return {
      locale: defaultLocale,
      setLocale: () => undefined,
      pending: false,
      t: (key: MessageKey, vars?: Record<string, string | number>) =>
        translate(defaultLocale, key, vars),
    } satisfies I18nCtx;
  }
  return ctx;
}
