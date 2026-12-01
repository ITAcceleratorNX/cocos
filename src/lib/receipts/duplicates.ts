import { prisma } from "@/lib/prisma";

export async function findDuplicateClaim(params: {
  fileSha256: string;
  receiptNumber?: string | null;
  purchasedAt?: Date | null;
  totalKzt?: number | null;
  excludeId?: string;
}) {
  const byHash = await prisma.receiptClaim.findFirst({
    where: {
      fileSha256: params.fileSha256,
      ...(params.excludeId ? { id: { not: params.excludeId } } : {}),
      status: { in: ["UNDER_REVIEW", "CONFIRMED", "BONUS_PAID"] },
    },
    orderBy: { createdAt: "asc" },
  });
  if (byHash) return { kind: "file" as const, claim: byHash };

  if (params.receiptNumber && params.purchasedAt && params.totalKzt != null) {
    const dayStart = new Date(params.purchasedAt);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(params.purchasedAt);
    dayEnd.setHours(23, 59, 59, 999);

    const byMeta = await prisma.receiptClaim.findFirst({
      where: {
        receiptNumber: params.receiptNumber,
        totalKzt: params.totalKzt,
        purchasedAt: { gte: dayStart, lte: dayEnd },
        ...(params.excludeId ? { id: { not: params.excludeId } } : {}),
        status: { in: ["UNDER_REVIEW", "CONFIRMED", "BONUS_PAID"] },
      },
      orderBy: { createdAt: "asc" },
    });
    if (byMeta) return { kind: "meta" as const, claim: byMeta };
  }

  return null;
}
