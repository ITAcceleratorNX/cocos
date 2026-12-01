import { createHash, randomUUID } from "crypto";
import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

function receiptsRoot() {
  return process.env.RECEIPTS_DIR || path.join(process.cwd(), "data", "receipts");
}

export function assertReceiptUpload(file: { type: string; size: number }) {
  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED.has(mime)) {
    throw new Error("invalid_file_type");
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("invalid_file_size");
  }
  const ext =
    mime === "application/pdf"
      ? ".pdf"
      : mime === "image/png"
        ? ".png"
        : ".jpg";
  return { mime, ext };
}

export async function saveReceiptFile(params: {
  partnerId: string;
  buffer: Buffer;
  mime: string;
  ext: string;
  originalName: string;
}) {
  const sha256 = createHash("sha256").update(params.buffer).digest("hex");
  const dir = path.join(receiptsRoot(), params.partnerId);
  await mkdir(dir, { recursive: true });
  const storedName = `${Date.now()}-${randomUUID()}${params.ext}`;
  const filePath = path.join(dir, storedName);
  await writeFile(filePath, params.buffer);
  return {
    filePath,
    fileSha256: sha256,
    fileSize: params.buffer.length,
    fileMime: params.mime,
    fileName: params.originalName.slice(0, 180),
  };
}

export async function readReceiptFile(filePath: string) {
  // prevent path escape outside receipts root
  const root = path.resolve(receiptsRoot());
  const abs = path.resolve(filePath);
  if (!abs.startsWith(root + path.sep) && abs !== root) {
    throw new Error("invalid_path");
  }
  return readFile(abs);
}
