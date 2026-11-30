import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import {
  createPartnerSession,
  getPartnerSession,
  hashPassword,
  safeEqual,
  verifySmsCode,
} from "@/lib/auth";

const schema = z.object({
  password: z.string().min(6).max(128),
  /** если нет сессии — нужен код + phone/email (восстановление) */
  phone: z.string().min(10).optional(),
  email: z.string().email().optional(),
  code: z.string().min(4).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const session = await getPartnerSession();
  let partnerId = session?.partnerId || null;

  if (!partnerId) {
    const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
    const email = parsed.data.email?.trim().toLowerCase() || null;
    const code = parsed.data.code;
    if ((!phone && !email) || !code) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }

    const partner = await prisma.partner.findFirst({
      where: phone ? { phone } : { email: email! },
    });
    if (!partner) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const latest = await prisma.authCode.findFirst({
      where: {
        usedAt: null,
        expiresAt: { gt: new Date() },
        ...(phone ? { phone } : { email: email! }),
      },
      orderBy: { createdAt: "desc" },
    });

    const ok =
      verifySmsCode(code) ||
      (latest ? safeEqual(latest.code, code) : false);
    if (!ok) {
      return NextResponse.json({ error: "invalid_code" }, { status: 401 });
    }
    if (latest) {
      await prisma.authCode.update({
        where: { id: latest.id },
        data: { usedAt: new Date() },
      });
    }
    partnerId = partner.id;
  }

  await prisma.partner.update({
    where: { id: partnerId },
    data: { passwordHash: hashPassword(parsed.data.password) },
  });

  if (!session) {
    await createPartnerSession(partnerId);
  }

  return NextResponse.json({ ok: true });
}
