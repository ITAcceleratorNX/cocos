type ParsedLine = {
  name: string;
  quantity: number;
  unitPriceKzt: number | null;
  lineTotalKzt: number | null;
};

export type ParsedReceipt = {
  receiptNumber: string | null;
  receiptSeller: string | null;
  purchasedAt: Date | null;
  totalKzt: number | null;
  lines: ParsedLine[];
  ocrStatus: "OK" | "PARTIAL" | "FAILED";
};

function parseMoney(raw: string): number | null {
  const cleaned = raw
    .replace(/\s/g, "")
    // OCR often reads ₸ as T / t / F
    .replace(/₸|тг|тңг|kzt|[TtFf]$/gi, "")
    .replace(",", ".");
  const m = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = Math.round(Number(m[0]));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parseDate(text: string): Date | null {
  const m =
    text.match(/(\d{2})[./](\d{2})[./](\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?/) ||
    text.match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  let y: number, mo: number, d: number, hh = 0, mm = 0, ss = 0;
  if (m[1].length === 4) {
    y = Number(m[1]);
    mo = Number(m[2]);
    d = Number(m[3]);
    hh = Number(m[4] || 0);
    mm = Number(m[5] || 0);
    ss = Number(m[6] || 0);
  } else {
    d = Number(m[1]);
    mo = Number(m[2]);
    y = Number(m[3]);
    hh = Number(m[4] || 0);
    mm = Number(m[5] || 0);
    ss = Number(m[6] || 0);
  }
  const dt = new Date(y, mo - 1, d, hh, mm, ss);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function findReceiptNumber(text: string): string | null {
  // Prefer long numeric Kaspi receipt / transfer ids
  const digit =
    text.match(/\b(\d{15,})\b/) ||
    text.match(/\b(\d{12,14})\b/) ||
    text.match(/(?:квитан\w*|kbutan\w*|чек|заказ|order)\D{0,12}(\d{8,})/i);
  if (digit?.[1]) return digit[1];

  const labeled = text.match(
    /(?:№|N[°ºo0]|#)\s*(?:квитан\w*|чек)?\s*[:№]?\s*([A-Z0-9-]{8,})/i,
  );
  if (labeled?.[1] && /\d/.test(labeled[1])) return labeled[1].trim();

  return null;
}

function findSeller(text: string): string | null {
  const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const row of rows) {
    const labeled = row.match(
      /^(?:продавец|merchant)\s*[:\-]\s*(.+)$/i,
    );
    if (labeled?.[1]) return labeled[1].trim().slice(0, 120);
  }
  for (const row of rows) {
    if (/^(?:ип|тоо)\b/i.test(row)) return row.slice(0, 120);
    if (/^Kaspi\s*Магазин/i.test(row)) return row.slice(0, 120);
  }
  return null;
}

function findTotal(text: string): number | null {
  const labeled = text.match(
    /(?:итого|всего|сумма|total|к\s*оплате|amount)\s*[:\-]?\s*([\d\s.,]+)\s*(?:₸|тг|T|t|F)?/i,
  );
  if (labeled) {
    const n = parseMoney(labeled[1]);
    if (n != null) return n;
  }

  // Kaspi transfer PDF: big amount line like "1 000 ₸" / OCR "1 000 T"
  const moneyLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const row of moneyLines) {
    const m = row.match(/^([\d\s]{1,12})\s*(?:₸|тг|T|t|F)$/i);
    if (!m) continue;
    const n = parseMoney(m[1]);
    // skip tiny/noise; commission 0 already filtered by parseMoney
    if (n != null && n >= 50) return n;
  }
  return null;
}

/** Heuristic line parser for Kaspi-like receipts. */
function findLines(text: string): ParsedLine[] {
  const lines: ParsedLine[] = [];
  const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  for (const row of rows) {
    // skip headers/totals
    if (/итого|всего|сумма|кассир|фискал|ндс|сдача|оплата/i.test(row)) continue;

    // Name .... 2 x 950 = 1900  OR  Name  1900
    let m = row.match(
      /^(.+?)\s+(\d+)\s*[xх×*]\s*([\d\s.,]+)\s*(?:=|—|-)?\s*([\d\s.,]+)?$/i,
    );
    if (m) {
      const qty = Number(m[2]) || 1;
      const unit = parseMoney(m[3]);
      const total = m[4] ? parseMoney(m[4]) : unit != null ? unit * qty : null;
      const name = m[1].replace(/\s{2,}/g, " ").trim();
      if (name.length >= 3) {
        lines.push({ name, quantity: qty, unitPriceKzt: unit, lineTotalKzt: total });
      }
      continue;
    }

    m = row.match(/^(.+?)\s{2,}([\d\s.,]+)\s*(?:₸|тг)?$/i);
    if (m) {
      const total = parseMoney(m[2]);
      const name = m[1].replace(/\s{2,}/g, " ").trim();
      if (name.length >= 3 && total != null && total > 0) {
        lines.push({
          name,
          quantity: 1,
          unitPriceKzt: total,
          lineTotalKzt: total,
        });
      }
    }
  }

  // de-dupe identical consecutive
  const out: ParsedLine[] = [];
  for (const l of lines) {
    const prev = out[out.length - 1];
    if (
      prev &&
      prev.name === l.name &&
      prev.quantity === l.quantity &&
      prev.lineTotalKzt === l.lineTotalKzt
    ) {
      continue;
    }
    out.push(l);
  }
  return out.slice(0, 40);
}

export function parseKaspiReceiptText(raw: string): ParsedReceipt {
  const text = (raw || "").replace(/\u00a0/g, " ").trim();
  if (!text || text.length < 20) {
    return {
      receiptNumber: null,
      receiptSeller: null,
      purchasedAt: null,
      totalKzt: null,
      lines: [],
      ocrStatus: "FAILED",
    };
  }

  const receiptNumber = findReceiptNumber(text);
  const receiptSeller = findSeller(text);
  const purchasedAt = parseDate(text);
  const lines = findLines(text);
  let totalKzt = findTotal(text);
  if (totalKzt == null && lines.length) {
    const sum = lines.reduce((s, l) => s + (l.lineTotalKzt || 0), 0);
    if (sum > 0) totalKzt = sum;
  }

  const filled =
    Number(Boolean(receiptNumber)) +
    Number(Boolean(purchasedAt)) +
    Number(Boolean(totalKzt)) +
    Number(lines.length > 0);

  let ocrStatus: ParsedReceipt["ocrStatus"] = "FAILED";
  if (filled >= 3) ocrStatus = "OK";
  else if (filled >= 1) ocrStatus = "PARTIAL";

  return {
    receiptNumber,
    receiptSeller,
    purchasedAt,
    totalKzt,
    lines,
    ocrStatus,
  };
}
