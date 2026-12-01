import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getPartnerSession } from "@/lib/auth";
import { readReceiptFile } from "@/lib/receipts/storage";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const claim = await prisma.receiptClaim.findUnique({ where: { id } });
  if (!claim) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const partnerSession = await getPartnerSession();
  const isAdmin = await getAdminSession();
  const isOwner = partnerSession?.partnerId === claim.partnerId;
  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  try {
    const buf = await readReceiptFile(claim.filePath);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": claim.fileMime,
        "Content-Disposition": `inline; filename="${encodeURIComponent(claim.fileName)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "file_missing" }, { status: 404 });
  }
}
