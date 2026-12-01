import { prisma } from "@/lib/prisma";
import { sendSms } from "@/lib/sms";

export async function notifyPartner(params: {
  partnerId: string;
  claimId?: string | null;
  type: string;
  title: string;
  body: string;
  sms?: boolean;
}) {
  await prisma.notification.create({
    data: {
      partnerId: params.partnerId,
      claimId: params.claimId || null,
      type: params.type,
      title: params.title,
      body: params.body,
    },
  });

  if (!params.sms) return;

  const partner = await prisma.partner.findUnique({
    where: { id: params.partnerId },
    select: { phone: true },
  });
  if (!partner?.phone || partner.phone.startsWith("email_")) return;

  await sendSms(partner.phone, `CoCo's: ${params.title}. ${params.body}`.slice(0, 200));
}
