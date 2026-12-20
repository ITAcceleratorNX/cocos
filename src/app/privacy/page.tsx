import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import "@/app/storefront.css";

export default function PrivacyPage() {
  return (
    <div className="storefront">
      <StoreHeader />
      <main className="sf-container sf-section">
        <h1 className="sf-title">Политика конфиденциальности</h1>
        <p className="sf-note">
          Мы обрабатываем контактные данные для регистрации в реферальной программе, входа и обратной
          связи по оптовым заявкам.
        </p>
      </main>
      <StoreFooter />
    </div>
  );
}
