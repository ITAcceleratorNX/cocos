import { execFile, execFileSync } from "child_process";
import { promisify } from "util";
import { accessSync, constants } from "fs";
import { mkdtemp, readdir, writeFile, rm } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { parseKaspiReceiptText, type ParsedReceipt } from "./parse-kaspi";

const execFileAsync = promisify(execFile);

const BIN_PATH =
  "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:" + (process.env.PATH || "");

function resolveBin(name: string): string {
  const candidates = [
    `/opt/homebrew/bin/${name}`,
    `/usr/local/bin/${name}`,
    `/usr/bin/${name}`,
  ];
  for (const c of candidates) {
    try {
      accessSync(c, constants.X_OK);
      return c;
    } catch {
      /* continue */
    }
  }
  try {
    const out = execFileSync("which", [name], {
      env: { ...process.env, PATH: BIN_PATH },
      encoding: "utf8",
    }).trim();
    if (out) return out.split("\n")[0];
  } catch {
    /* fall through */
  }
  return name;
}

const TESSERACT = resolveBin("tesseract");
const PDFTOPPM = resolveBin("pdftoppm");

async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    // Import implementation file to avoid pdf-parse debug self-test on load
    const mod = await import("pdf-parse/lib/pdf-parse.js");
    const pdfParse = (mod.default || mod) as (b: Buffer) => Promise<{ text: string }>;
    const data = await pdfParse(buffer);
    return (data.text || "").trim();
  } catch (e) {
    console.error("[ocr:pdf-parse]", e);
    return "";
  }
}

async function tesseractOnce(filePath: string, psm: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync(
      TESSERACT,
      [filePath, "stdout", "-l", "rus+eng", "--psm", psm],
      {
        timeout: 90_000,
        maxBuffer: 8 * 1024 * 1024,
        env: { ...process.env, PATH: BIN_PATH },
      },
    );
    return (stdout || "").trim();
  } catch (e) {
    console.error(`[ocr:tesseract:psm${psm}]`, e);
    return "";
  }
}

/** Try a few page-seg modes; keep the richest text (Kaspi PDFs vary). */
async function tesseractImage(filePath: string): Promise<string> {
  const modes = ["4", "3", "6"];
  let best = "";
  for (const psm of modes) {
    const text = await tesseractOnce(filePath, psm);
    if (text.length > best.length) best = text;
    // early stop if we already see amount + long id
    if (/\d{12,}/.test(text) && /[\d\s]{2,}\s*[₸TtFт]/.test(text)) break;
  }
  return best;
}

async function pdfToImagesThenOcr(buffer: Buffer): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "cocos-ocr-"));
  try {
    const pdfPath = path.join(dir, "doc.pdf");
    await writeFile(pdfPath, buffer);
    try {
      await execFileAsync(
        PDFTOPPM,
        ["-png", "-r", "220", "-f", "1", "-l", "2", pdfPath, path.join(dir, "page")],
        {
          timeout: 90_000,
          env: { ...process.env, PATH: BIN_PATH },
        },
      );
    } catch (e) {
      console.error("[ocr:pdftoppm]", e);
      return "";
    }
    const files = (await readdir(dir))
      .filter((f) => f.startsWith("page") && f.endsWith(".png"))
      .sort();
    const parts: string[] = [];
    for (const f of files) {
      const text = await tesseractImage(path.join(dir, f));
      if (text) parts.push(text);
    }
    return parts.join("\n");
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export async function recognizeReceipt(params: {
  buffer: Buffer;
  mime: string;
}): Promise<ParsedReceipt & { rawText: string }> {
  let rawText = "";

  if (params.mime === "application/pdf") {
    rawText = await extractPdfText(params.buffer);
    if (rawText.replace(/\s/g, "").length < 40) {
      const ocr = await pdfToImagesThenOcr(params.buffer);
      if (ocr.length > rawText.length) rawText = ocr;
    }
  } else {
    const dir = await mkdtemp(path.join(tmpdir(), "cocos-img-"));
    try {
      const ext = params.mime.includes("png") ? ".png" : ".jpg";
      const imgPath = path.join(dir, `img${ext}`);
      await writeFile(imgPath, params.buffer);
      rawText = await tesseractImage(imgPath);
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  const parsed = parseKaspiReceiptText(rawText);
  return { ...parsed, rawText: rawText.slice(0, 50_000) };
}
