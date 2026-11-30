import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { createPartnerSession, hashPassword, safeEqual } from "@/lib/auth";

const schema = z.object({
  phone: z.string().min(10).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).max(128),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
  const email = parsed.data.email?.trim().toLowerCase() || null;
  if (!phone && !email) {
    return NextResponse.json({ error: "phone_or_email_required" }, { status: 400 });
  }

  const partner = await prisma.partner.findFirst({
    where: phone ? { phone } : { email: email! },
  });
  if (!partner) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (partner.status === "BLOCKED") {
    return NextResponse.json({ error: "blocked" }, { status: 403 });
  }
  if (!partner.passwordHash) {
    return NextResponse.json({ error: "no_password" }, { status: 400 });
  }

  const hash = hashPassword(parsed.data.password);
  if (!safeEqual(partner.passwordHash, hash)) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  await createPartnerSession(partner.id);

  return NextResponse.json({
    ok: true,
    client: {
      id: partner.id,
      referralCode: partner.referralCode,
      name: partner.name,
      status: partner.status,
    },
  });
}
