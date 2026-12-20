import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import "@/app/storefront.css";

export default function OfferPage() {
  return (
    <div className="storefront">
      <StoreHeader />
      <main className="sf-container sf-section">
        <h1 className="sf-title">Оферта</h1>
        <p className="sf-note">
          Документ публичной оферты партнёрской программы CoCo’s. Полный текст доступен у администратора
          программы.
        </p>
      </main>
      <StoreFooter />
    </div>
  );
}
