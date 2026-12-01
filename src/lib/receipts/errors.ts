const RECEIPT_API_ERRORS: Record<string, string> = {
  invalid_file_type: "Допустимы только PDF, JPG, PNG",
  invalid_file_size: "Файл слишком большой (макс. 10 МБ)",
  product_required: "Выберите товар",
  duplicate_blocked: "Дубль чека — начисление заблокировано",
  reject_reason_required: "Укажите причину отклонения",
  already_paid: "Бонус уже начислен",
  invalid_bonus: "Проверьте сумму / процент бонуса и CoCo’s сумму",
};

export function receiptErrorMessage(code?: string | null, fallback = "Ошибка") {
  if (!code) return fallback;
  return RECEIPT_API_ERRORS[code] || code || fallback;
}
