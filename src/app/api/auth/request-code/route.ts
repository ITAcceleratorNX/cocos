import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import { issueAuthCode } from "@/lib/auth";
import { isMockSms } from "@/lib/settings";
import { authCodeMessage, sendSms } from "@/lib/sms";
import { sendAuthEmail } from "@/lib/email-auth";

/** Код только для восстановления пароля (SMS / email). */
const schema = z.object({
  phone: z.string().min(10).optional(),
  email: z.string().email().optional(),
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
  if (parsed.data.phone && !phone) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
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

  const issued = await issueAuthCode({
    phone: phone || partner.phone || undefined,
    email: email || partner.email || undefined,
    partnerId: partner.id,
  });

  let channel: "sms" | "email" = phone ? "sms" : "email";
  let showCode = Boolean(issued.displayCode);

  if (phone) {
    const sms = await sendSms(phone, authCodeMessage(issued.code));
    if (!sms.ok) {
      const fallback = email || partner.email;
      if (fallback) {
        const mail = await sendAuthEmail(fallback, issued.code);
        if (!mail.ok) {
          return NextResponse.json(
            { error: "delivery_failed", detail: mail.error || sms.error },
            { status: 502 },
          );
        }
        channel = "email";
        if (mail.provider === "mock") showCode = true;
      } else {
        return NextResponse.json(
          { error: "sms_failed", detail: sms.error },
          { status: 502 },
        );
      }
    }
  } else if (email) {
    const mail = await sendAuthEmail(email, issued.code);
    if (!mail.ok) {
      return NextResponse.json(
        { error: "email_failed", detail: mail.error },
        { status: 502 },
      );
    }
    if (mail.provider === "mock") showCode = true;
  }

  return NextResponse.json({
    ok: true,
    mock: isMockSms() || showCode,
    channel,
    code: showCode ? issued.code : issued.displayCode,
  });
}
