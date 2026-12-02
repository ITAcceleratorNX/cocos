import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

/** Excel: партнёры с балансом + товары, за которые начислен бонус. */
export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const partners = await prisma.partner.findMany({
    where: { status: "APPROVED", bonusBalance: { gt: 0 } },
    orderBy: { bonusBalance: "desc" },
    include: {
      receiptClaims: {
        where: { status: "BONUS_PAID", bonusLedgerId: { not: null } },
        include: {
          product: { select: { name: true } },
          bonusLedger: { select: { amountKzt: true } },
        },
        orderBy: { reviewedAt: "desc" },
      },
    },
  });

  const workbook = new ExcelJS.Workbook();
  const summary = workbook.addWorksheet("К выплате");
  summary.columns = [
    { header: "Партнёр", key: "name", width: 24 },
    { header: "ID", key: "code", width: 12 },
    { header: "Телефон", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "ИИН", key: "iin", width: 16 },
    { header: "Реквизиты", key: "req", width: 36 },
    { header: "Товары (бонусы)", key: "products", width: 48 },
    { header: "Баланс ₸", key: "amount", width: 12 },
  ];

  for (const p of partners) {
    const products = p.receiptClaims
      .map((c) => {
        const name = c.product?.name || "без товара";
        const amt = c.bonusLedger?.amountKzt ?? 0;
        return `${name} (+${amt} ₸)`;
      })
      .join("; ");

    summary.addRow({
      name: p.name,
      code: p.referralCode,
      phone: p.phone,
      email: p.email || "",
      iin: p.iin || "",
      req: p.payoutRequisites || "",
      products: products || "—",
      amount: p.bonusBalance,
    });
  }

  const details = workbook.addWorksheet("По чекам");
  details.columns = [
    { header: "Партнёр", key: "partner", width: 24 },
    { header: "ID", key: "code", width: 12 },
    { header: "Товар", key: "product", width: 36 },
    { header: "Бонус ₸", key: "bonus", width: 12 },
    { header: "Чек", key: "claim", width: 28 },
  ];
  for (const p of partners) {
    for (const c of p.receiptClaims) {
      details.addRow({
        partner: p.name,
        code: p.referralCode,
        product: c.product?.name || "—",
        bonus: c.bonusLedger?.amountKzt ?? 0,
        claim: c.id,
      });
    }
  }

  const buf = await workbook.xlsx.writeBuffer();
  return new NextResponse(buf, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="cocos-payouts.xlsx"`,
    },
  });
}
