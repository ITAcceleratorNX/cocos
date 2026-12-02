import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { applyBonus } from "@/lib/bonus";
import { findDuplicateClaim } from "@/lib/receipts/duplicates";
import { notifyPartner } from "@/lib/receipts/notify";

const patchSchema = z.object({
  action: z.enum(["save", "confirm", "reject", "award"]),
  receiptNumber: z.string().max(80).nullable().optional(),
  receiptSeller: z.string().max(120).nullable().optional(),
  purchasedAt: z.string().nullable().optional(),
  totalKzt: z.number().int().nonnegative().nullable().optional(),
  cocoTotalKzt: z.number().int().nonnegative().nullable().optional(),
  rejectReason: z.string().min(2).max(500).optional(),
  bonusMode: z.enum(["percent", "fixed"]).optional(),
  bonusPercent: z.number().positive().max(100).optional(),
  bonusFixedKzt: z.number().int().positive().optional(),
  lineItems: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string().min(1).max(200),
        quantity: z.number().int().positive(),
        unitPriceKzt: z.number().int().nonnegative().nullable().optional(),
        lineTotalKzt: z.number().int().nonnegative().nullable().optional(),
        matchedProductId: z.string().nullable().optional(),
        includedInBonus: z.boolean(),
      }),
    )
    .optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  const claim = await prisma.receiptClaim.findUnique({
    where: { id },
    include: {
      lineItems: true,
      product: { select: { id: true, name: true } },
    },
  });
  if (!claim) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const admin = process.env.ADMIN_EMAIL || "admin";
  const data = parsed.data;

  async function saveFields() {
    if (data.lineItems) {
      await prisma.receiptLineItem.deleteMany({ where: { claimId: id } });
      await prisma.receiptLineItem.createMany({
        data: data.lineItems.map((l, i) => ({
          claimId: id,
          name: l.name,
          quantity: l.quantity,
          unitPriceKzt: l.unitPriceKzt ?? null,
          lineTotalKzt: l.lineTotalKzt ?? null,
          matchedProductId: l.matchedProductId || null,
          includedInBonus: l.includedInBonus,
          sortOrder: i,
        })),
      });
      const coco = data.lineItems
        .filter((l) => l.includedInBonus)
        .reduce((s, l) => s + (l.lineTotalKzt || 0), 0);
      data.cocoTotalKzt = data.cocoTotalKzt ?? (coco > 0 ? coco : null);
    }

    const dup = await findDuplicateClaim({
      fileSha256: claim!.fileSha256,
      receiptNumber: data.receiptNumber ?? claim!.receiptNumber,
      purchasedAt: data.purchasedAt
        ? new Date(data.purchasedAt)
        : claim!.purchasedAt,
      totalKzt: data.totalKzt !== undefined ? data.totalKzt : claim!.totalKzt,
      excludeId: id,
    });

    return prisma.receiptClaim.update({
      where: { id },
      data: {
        receiptNumber:
          data.receiptNumber !== undefined ? data.receiptNumber : undefined,
        receiptSeller:
          data.receiptSeller !== undefined ? data.receiptSeller : undefined,
        purchasedAt:
          data.purchasedAt === undefined
            ? undefined
            : data.purchasedAt
              ? new Date(data.purchasedAt)
              : null,
        totalKzt: data.totalKzt !== undefined ? data.totalKzt : undefined,
        cocoTotalKzt:
          data.cocoTotalKzt !== undefined ? data.cocoTotalKzt : undefined,
        duplicateWarning: Boolean(dup),
        duplicateOfId: dup?.claim.id || null,
      },
      select: {
        id: true,
        status: true,
        duplicateWarning: true,
        cocoTotalKzt: true,
      },
    });
  }

  if (data.action === "save") {
    const updated = await saveFields();
    return NextResponse.json({ ok: true, claim: updated });
  }

  if (data.action === "reject") {
    if (!data.rejectReason?.trim()) {
      return NextResponse.json({ error: "reject_reason_required" }, { status: 400 });
    }
    if (claim.status === "BONUS_PAID") {
      return NextResponse.json({ error: "already_paid" }, { status: 400 });
    }
    const updated = await prisma.receiptClaim.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectReason: data.rejectReason.trim(),
        reviewedAt: new Date(),
        reviewedBy: admin,
      },
    });
    await prisma.auditLog.create({
      data: {
        actor: admin,
        action: "receipt_reject",
        entity: "ReceiptClaim",
        entityId: id,
        meta: { reason: data.rejectReason },
      },
    });
    await notifyPartner({
      partnerId: claim.partnerId,
      claimId: id,
      type: "receipt_rejected",
      title: "Чек отклонён",
      body: data.rejectReason.trim(),
      sms: true,
    });
    return NextResponse.json({ ok: true, claim: updated });
  }

  if (data.action === "confirm") {
    if (claim.status === "BONUS_PAID") {
      return NextResponse.json({ error: "already_paid" }, { status: 400 });
    }
    const updated = await saveFields();
    if (updated.duplicateWarning) {
      return NextResponse.json(
        { error: "duplicate_blocked", claim: updated },
        { status: 409 },
      );
    }
    const confirmed = await prisma.receiptClaim.update({
      where: { id },
      data: {
        status: "CONFIRMED",
        reviewedAt: new Date(),
        reviewedBy: admin,
        rejectReason: null,
      },
    });
    await prisma.auditLog.create({
      data: {
        actor: admin,
        action: "receipt_confirm",
        entity: "ReceiptClaim",
        entityId: id,
      },
    });
    await notifyPartner({
      partnerId: claim.partnerId,
      claimId: id,
      type: "receipt_confirmed",
      title: "Покупка подтверждена",
      body: "Администратор подтвердил чек. Ожидайте начисление бонуса.",
      sms: true,
    });
    return NextResponse.json({ ok: true, claim: confirmed });
  }

  if (data.action === "award") {
    if (claim.status === "BONUS_PAID") {
      return NextResponse.json({ error: "already_paid" }, { status: 400 });
    }
    const latest = await saveFields();
    if (latest.duplicateWarning) {
      return NextResponse.json(
        { error: "duplicate_blocked", claim: latest },
        { status: 409 },
      );
    }
    const base = latest.cocoTotalKzt ?? 0;
    let amount = 0;
    if (data.bonusMode === "percent") {
      if (!data.bonusPercent || base <= 0) {
        return NextResponse.json({ error: "invalid_bonus" }, { status: 400 });
      }
      amount = Math.round((base * data.bonusPercent) / 100);
    } else if (data.bonusMode === "fixed") {
      amount = data.bonusFixedKzt || 0;
    }
    if (amount <= 0) {
      return NextResponse.json({ error: "invalid_bonus" }, { status: 400 });
    }

    const productName = claim.product?.name || "товар не указан";
    let result: Awaited<ReturnType<typeof applyBonus>>;
    try {
      result = await applyBonus({
        partnerId: claim.partnerId,
        amountKzt: amount,
        kind: "CREDIT",
        comment: `Бонус по чеку · ${productName} · ${amount.toLocaleString("ru-KZ")} ₸ (база CoCo’s ${base} ₸)`,
        adminActor: admin,
        idempotencyKey: `receipt:${id}`,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "bonus_failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const paid = await prisma.receiptClaim.update({
      where: { id },
      data: {
        status: "BONUS_PAID",
        bonusLedgerId: result.ledger.id,
        reviewedAt: new Date(),
        reviewedBy: admin,
      },
    });

    await prisma.auditLog.create({
      data: {
        actor: admin,
        action: "receipt_award",
        entity: "ReceiptClaim",
        entityId: id,
        meta: { amountKzt: amount, ledgerId: result.ledger.id },
      },
    });

    await notifyPartner({
      partnerId: claim.partnerId,
      claimId: id,
      type: "receipt_bonus",
      title: "Бонус начислен",
      body: `+${amount.toLocaleString("ru-KZ")} ₸ за подтверждённую покупку`,
      sms: true,
    });

    return NextResponse.json({ ok: true, claim: paid, bonus: result });
  }

  return NextResponse.json({ error: "invalid" }, { status: 400 });
}
