import { getLocale } from "@/lib/i18n";
import { I18nProvider } from "@/components/I18nProvider";

/** Server wrapper: reads cookie and hydrates client provider. */
export async function I18nServerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return <I18nProvider initialLocale={locale}>{children}</I18nProvider>;
}
