import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

/** Excel: партнёры с положительным бонусным балансом (к выплате). */
export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const partners = await prisma.partner.findMany({
    where: { status: "APPROVED", bonusBalance: { gt: 0 } },
    orderBy: { bonusBalance: "desc" },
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
    { header: "Баланс ₸", key: "amount", width: 12 },
  ];

  for (const p of partners) {
    summary.addRow({
      name: p.name,
      code: p.referralCode,
      phone: p.phone,
      email: p.email || "",
      iin: p.iin || "",
      req: p.payoutRequisites || "",
      amount: p.bonusBalance,
    });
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
