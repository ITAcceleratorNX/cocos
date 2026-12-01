import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPartnerSession } from "@/lib/auth";
import { assertReceiptUpload, saveReceiptFile } from "@/lib/receipts/storage";
import { recognizeReceipt } from "@/lib/receipts/ocr";
import { findDuplicateClaim } from "@/lib/receipts/duplicates";
import { notifyPartner } from "@/lib/receipts/notify";

export async function GET() {
  const session = await getPartnerSession();
  if (!session || session.partner.status !== "APPROVED") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const claims = await prisma.receiptClaim.findMany({
    where: { partnerId: session.partnerId },
    include: {
      product: { select: { id: true, name: true } },
      bonusLedger: { select: { amountKzt: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ ok: true, claims });
}

export async function POST(req: Request) {
  const session = await getPartnerSession();
  if (!session || session.partner.status !== "APPROVED") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }

  const productId = String(form.get("productId") || "").trim() || null;
  const referralEventId = String(form.get("referralEventId") || "").trim() || null;

  if (!productId) {
    return NextResponse.json({ error: "product_required" }, { status: 400 });
  }

  const product = await prisma.product.findFirst({
    where: { id: productId, active: true },
  });
  if (!product) {
    return NextResponse.json({ error: "product_not_found" }, { status: 404 });
  }

  if (referralEventId) {
    const ev = await prisma.referralEvent.findFirst({
      where: {
        id: referralEventId,
        partnerId: session.partnerId,
        type: "KASPI_CLICK",
      },
    });
    if (!ev) {
      return NextResponse.json({ error: "event_not_found" }, { status: 404 });
    }
  }

  let mimeExt: { mime: string; ext: string };
  try {
    mimeExt = assertReceiptUpload({
      type: file.type,
      size: file.size,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "invalid_file";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const saved = await saveReceiptFile({
    partnerId: session.partnerId,
    buffer,
    mime: mimeExt.mime,
    ext: mimeExt.ext,
    originalName: file.name || `receipt${mimeExt.ext}`,
  });

  const recognized = await recognizeReceipt({
    buffer,
    mime: mimeExt.mime,
  });

  // Match line items to CoCo's catalog by name substring; coco total from included lines
  const catalog = await prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true },
  });

  const lineCreates = recognized.lines.map((l, i) => {
    const matched =
      catalog.find((p) =>
        l.name.toLowerCase().includes(p.name.toLowerCase().slice(0, 12)) ||
        p.name.toLowerCase().includes(l.name.toLowerCase().slice(0, 12)),
      ) || null;
    const looksCoco = /coco|коко|проклад|трусик|послерод/i.test(l.name);
    const included = Boolean(matched) || looksCoco;
    return {
      name: l.name.slice(0, 200),
      quantity: l.quantity,
      unitPriceKzt: l.unitPriceKzt,
      lineTotalKzt: l.lineTotalKzt,
      matchedProductId: matched?.id || (included ? product.id : null),
      includedInBonus: included,
      sortOrder: i,
    };
  });

  let cocoTotalKzt =
    lineCreates
      .filter((l) => l.includedInBonus)
      .reduce((s, l) => s + (l.lineTotalKzt || 0), 0) || null;
  // No line items (e.g. Kaspi transfer PDF) — keep total for admin review
  if (!cocoTotalKzt && recognized.totalKzt && lineCreates.length === 0) {
    cocoTotalKzt = recognized.totalKzt;
    lineCreates.push({
      name: "Сумма по чеку / переводу",
      quantity: 1,
      unitPriceKzt: recognized.totalKzt,
      lineTotalKzt: recognized.totalKzt,
      matchedProductId: product.id,
      includedInBonus: true,
      sortOrder: 0,
    });
  }

  const dup = await findDuplicateClaim({
    fileSha256: saved.fileSha256,
    receiptNumber: recognized.receiptNumber,
    purchasedAt: recognized.purchasedAt,
    totalKzt: recognized.totalKzt,
  });

  // «Продавец» = партнёр, который загрузил чек (имя + реферальный ID)
  const partnerSeller = `${session.partner.name} (${session.partner.referralCode})`;

  const claim = await prisma.receiptClaim.create({
    data: {
      partnerId: session.partnerId,
      productId,
      referralEventId,
      status: "UNDER_REVIEW",
      ocrStatus: recognized.ocrStatus,
      fileName: saved.fileName,
      fileMime: saved.fileMime,
      fileSize: saved.fileSize,
      filePath: saved.filePath,
      fileSha256: saved.fileSha256,
      receiptNumber: recognized.receiptNumber,
      receiptSeller: partnerSeller,
      purchasedAt: recognized.purchasedAt,
      totalKzt: recognized.totalKzt,
      cocoTotalKzt,
      ocrRawText: recognized.rawText || null,
      duplicateWarning: Boolean(dup),
      duplicateOfId: dup?.claim.id || null,
      lineItems: { create: lineCreates },
    },
    select: {
      id: true,
      status: true,
      ocrStatus: true,
      duplicateWarning: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actor: session.partner.referralCode,
      action: "receipt_upload",
      entity: "ReceiptClaim",
      entityId: claim.id,
      meta: {
        ocrStatus: claim.ocrStatus,
        duplicateWarning: claim.duplicateWarning,
      },
    },
  });

  await notifyPartner({
    partnerId: session.partnerId,
    claimId: claim.id,
    type: "receipt_uploaded",
    title: "Чек на проверке",
    body: dup
      ? "Заявка принята, но похожий чек уже есть — админ проверит вручную."
      : "Заявка принята. Ожидайте решения администратора.",
    sms: false,
  });

  return NextResponse.json({
    ok: true,
    claim,
    duplicateWarning: Boolean(dup),
  });
}

