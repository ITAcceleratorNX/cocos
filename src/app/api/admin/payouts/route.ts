import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applyBonus } from "@/lib/bonus";

const schema = z.object({
  partnerId: z.string().min(1),
  amountKzt: z.number().int().positive().optional(),
  comment: z.string().min(2).max(500).optional(),
});

/** Mark partner bonus balance (or part of it) as paid out. */
export async function POST(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  const partner = await prisma.partner.findUnique({
    where: { id: parsed.data.partnerId },
  });
  if (!partner) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (partner.bonusBalance <= 0) {
    return NextResponse.json({ error: "nothing_to_pay" }, { status: 400 });
  }

  const amount = parsed.data.amountKzt ?? partner.bonusBalance;
  if (amount > partner.bonusBalance) {
    return NextResponse.json({ error: "amount_exceeds_balance" }, { status: 400 });
  }

  const admin = process.env.ADMIN_EMAIL || "admin";
  try {
    const result = await applyBonus({
      partnerId: partner.id,
      amountKzt: amount,
      kind: "PAYOUT",
      comment:
        parsed.data.comment?.trim() ||
        `Выплата бонуса ${amount.toLocaleString("ru-KZ")} ₸`,
      adminActor: admin,
      idempotencyKey: `payout:${partner.id}:${amount}:${Date.now()}`,
    });
    return NextResponse.json({ ok: true, bonus: result });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "payout_failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
