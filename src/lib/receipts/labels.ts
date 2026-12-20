import { translate, type Locale, type MessageKey } from "@/lib/i18n/messages";

const claimKeys: Record<string, MessageKey> = {
  UNDER_REVIEW: "status_UNDER_REVIEW",
  CONFIRMED: "status_CONFIRMED",
  BONUS_PAID: "status_BONUS_PAID",
  REJECTED: "status_REJECTED",
};

const ocrKeys: Record<string, MessageKey> = {
  OK: "ocr_OK",
  PARTIAL: "ocr_PARTIAL",
  FAILED: "ocr_FAILED",
};

/** @deprecated use claimStatusLabel(status, locale) */
export const CLAIM_STATUS_RU: Record<string, string> = {
  UNDER_REVIEW: "На проверке",
  CONFIRMED: "Подтверждён",
  BONUS_PAID: "Бонус начислен",
  REJECTED: "Отклонён",
};

/** @deprecated use ocrStatusLabel(status, locale) */
export const OCR_STATUS_RU: Record<string, string> = {
  OK: "Распознан",
  PARTIAL: "Частично",
  FAILED: "Не распознан",
};

export function claimStatusLabel(status: string, locale: Locale = "ru") {
  const key = claimKeys[status];
  return key ? translate(locale, key) : status;
}

export function ocrStatusLabel(status: string, locale: Locale = "ru") {
  const key = ocrKeys[status];
  return key ? translate(locale, key) : status;
}
