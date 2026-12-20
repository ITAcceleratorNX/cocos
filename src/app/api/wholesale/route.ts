import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(8).max(40),
  email: z.string().email(),
  type: z.string().min(1).max(40),
  message: z.string().max(2000).optional(),
});

/**
 * Wholesale / B2B lead intake.
 * Persists to logs for now; can be wired to CRM/email later without UI changes.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  console.info("[wholesale-lead]", {
    at: new Date().toISOString(),
    ...parsed.data,
  });

  return NextResponse.json({ ok: true });
}
