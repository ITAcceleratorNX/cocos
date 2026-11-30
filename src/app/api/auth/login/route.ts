import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import {
  createAdminSession,
  createPartnerSession,
  hashPassword,
  safeEqual,
} from "@/lib/auth";

const schema = z.object({
  phone: z.string().min(10).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).max(128),
});

function isAdminLogin(email: string | null, password: string) {
  if (!email) return false;
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@cocos.kz").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "cocos-admin";
  return email === adminEmail && password === adminPassword;
}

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

  // Админ входит через тот же /api/auth/login (email + пароль из env)
  if (isAdminLogin(email, parsed.data.password)) {
    await createAdminSession();
    return NextResponse.json({ ok: true, role: "admin" as const });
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
  if (partner.status === "PENDING") {
    return NextResponse.json({ error: "pending" }, { status: 403 });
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
    role: "partner" as const,
    client: {
      id: partner.id,
      referralCode: partner.referralCode,
      name: partner.name,
      status: partner.status,
    },
  });
}
