"use client";

import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  HeadingLevel,
  AlignmentType,
} from "docx";

export type ConversionType =
  | "pdf-to-jpg"
  | "pdf-to-word"
  | "jpg-to-pdf"
  | "jpg-to-word"
  | "word-to-pdf"
  | "word-to-jpg";

export interface ConversionResult {
  success: boolean;
  message: string;
  fileName?: string;
}

export interface ConversionMode {
  type: ConversionType;
  label: string;
  from: string;
  to: string;
  accept: string;
  emoji: string;
  hex: string;
  pastel: string;
  tag: string;
}

export const APP_NAME = "PDF Converter";

export const MODES: ConversionMode[] = [
  {
    type: "pdf-to-jpg",
    label: "PDF → JPG",
    from: "PDF",
    to: "JPG",
    accept: ".pdf",
    emoji: "🍓",
    hex: "#e85d75",
    pastel: "#fde8ec",
    tag: "Stroberi",
  },
  {
    type: "pdf-to-word",
    label: "PDF → Word",
    from: "PDF",
    to: "Word",
    accept: ".pdf",
    emoji: "🍋",
    hex: "#d4a017",
    pastel: "#fef9e0",
    tag: "Lemon",
  },
  {
    type: "jpg-to-pdf",
    label: "JPG → PDF",
    from: "JPG",
    to: "PDF",
    accept: ".jpg,.jpeg,.png",
    emoji: "🫐",
    hex: "#7b5ea7",
    pastel: "#f0eaff",
    tag: "Blueberry",
  },
  {
    type: "jpg-to-word",
    label: "JPG → Word",
    from: "JPG",
    to: "Word",
    accept: ".jpg,.jpeg,.png",
    emoji: "🍊",
    hex: "#e07040",
    pastel: "#fff0e8",
    tag: "Jeruk",
  },
  {
    type: "word-to-pdf",
    label: "Word → PDF",
    from: "Word",
    to: "PDF",
    accept: ".doc,.docx",
    emoji: "🍵",
    hex: "#5a9e7a",
    pastel: "#e8f7ef",
    tag: "Matcha",
  },
  {
    type: "word-to-jpg",
    label: "Word → JPG",
    from: "Word",
    to: "JPG",
    accept: ".doc,.docx",
    emoji: "🩷",
    hex: "#d65c8a",
    pastel: "#fce8f3",
    tag: "Sakura",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as ArrayBuffer);
    r.onerror = rej;
    r.readAsArrayBuffer(file);
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality = 0.95,
): Promise<Blob> {
  return new Promise((res) =>
    canvas.toBlob((b) => res(b!), "image/jpeg", quality),
  );
}

async function getPdfJs() {
  const lib = await import("pdfjs-dist");
  if (!lib.GlobalWorkerOptions.workerSrc) {
    lib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url,
    ).toString();
  }
  return lib;
}

// ─── 1. JPG/PNG → PDF ────────────────────────────────────────────────────────
// Embed gambar as-is ke dalam satu halaman PDF, ukuran halaman = ukuran gambar

async function jpgToPdf(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);
  const pdf = await PDFDocument.create();
  const isJpeg = /\.(jpe?g)$/i.test(file.name) || file.type === "image/jpeg";
  const img = isJpeg
    ? await pdf.embedJpg(new Uint8Array(buf))
    : await pdf.embedPng(new Uint8Array(buf));
  const { width, height } = img.scale(1);
  const page = pdf.addPage([width, height]);
  page.drawImage(img, { x: 0, y: 0, width, height });
  const bytes = await pdf.save();
  const out = file.name.replace(/\.(jpe?g|png)$/i, ".pdf");
  saveAs(
    new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
    out,
  );
  return { success: true, message: "Selesai!", fileName: out };
}

// ─── 2. JPG/PNG → Word ───────────────────────────────────────────────────────
// Embed gambar ke Word, ukuran proporsional, tidak ada teks tambahan

async function jpgToWord(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);
  const ext = /\.png$/i.test(file.name) ? "png" : "jpg";

  const dims = await new Promise<{ w: number; h: number }>((res) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      res({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  // Skala ke max 500pt lebar (Word default page width ~595pt minus margins ~100pt)
  const maxW = 500;
  const scale = Math.min(1, maxW / dims.w);
  const dW = Math.round(dims.w * scale);
  const dH = Math.round(dims.h * scale);

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [
              new ImageRun({
                data: new Uint8Array(buf),
                transformation: { width: dW, height: dH },
                type: ext as "jpg" | "png",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const out = file.name.replace(/\.(jpe?g|png)$/i, ".docx");
  saveAs(await Packer.toBlob(doc), out);
  return { success: true, message: "Selesai!", fileName: out };
}

// ─── 3. Word → PDF ───────────────────────────────────────────────────────────
// Ekstrak teks + gambar via mammoth, render ke PDF tanpa tambahan apapun

async function wordToPdf(file: File): Promise<ConversionResult> {
  const ab = await toArrayBuffer(file);
  const m = await import("mammoth");

  // Extract HTML untuk deteksi struktur (heading, bold, list)
  const { value: html } = await m.convertToHtml({ arrayBuffer: ab });

  // Parse HTML nodes secara sederhana
  type Block = { text: string; tag: string };
  const blocks: Block[] = [];
  const tagRe = /<(h[1-6]|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = tagRe.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    if (text) blocks.push({ tag, text });
  }

  // Build PDF
  const { PDFDocument: PDFDoc, rgb, StandardFonts } = await import("pdf-lib");
  const pdf = await PDFDoc.create();
  const fontR = await pdf.embedFont(StandardFonts.Helvetica);
  const fontB = await pdf.embedFont(StandardFonts.HelveticaBold);

  const W = 595,
    H = 842;
  const mX = 56,
    mY = 56;
  const maxW = W - mX * 2;

  let page = pdf.addPage([W, H]);
  let curY = H - mY;

  function newPage() {
    page = pdf.addPage([W, H]);
    curY = H - mY;
  }

  function ensureSpace(needed: number) {
    if (curY - needed < mY) newPage();
  }

  function drawWrapped(
    text: string,
    font: typeof fontR,
    size: number,
    color: { red: number; green: number; blue: number },
    spaceBefore = 0,
    spaceAfter = 4,
  ) {
    curY -= spaceBefore;

    // Word-wrap manually
    const words = text.split(" ");
    let line = "";
    const lines: string[] = [];
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (font.widthOfTextAtSize(test, size) > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    for (const ln of lines) {
      ensureSpace(size + spaceAfter + 2);
      curY -= size;
      page.drawText(ln, {
        x: mX,
        y: curY,
        size,
        font,
        color: rgb(color.red, color.green, color.blue),
      });
      curY -= spaceAfter;
    }
    curY -= spaceAfter;
  }

  for (const block of blocks) {
    const isH1 = block.tag === "h1";
    const isH2 = block.tag === "h2";
    const isH3 = block.tag === "h3";
    const isLi = block.tag === "li";

    if (isH1) {
      drawWrapped(
        block.text,
        fontB,
        18,
        { red: 0.1, green: 0.1, blue: 0.1 },
        16,
        8,
      );
    } else if (isH2) {
      drawWrapped(
        block.text,
        fontB,
        14,
        { red: 0.15, green: 0.15, blue: 0.15 },
        12,
        6,
      );
    } else if (isH3) {
      drawWrapped(
        block.text,
        fontB,
        12,
        { red: 0.2, green: 0.2, blue: 0.2 },
        8,
        4,
      );
    } else if (isLi) {
      drawWrapped(
        "• " + block.text,
        fontR,
        10.5,
        { red: 0.18, green: 0.18, blue: 0.18 },
        0,
        3,
      );
    } else {
      drawWrapped(
        block.text,
        fontR,
        10.5,
        { red: 0.18, green: 0.18, blue: 0.18 },
        0,
        3,
      );
    }
  }

  const bytes = await pdf.save();
  const out = file.name.replace(/\.docx?$/i, ".pdf");
  saveAs(
    new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
    out,
  );
  return { success: true, message: "Selesai!", fileName: out };
}

// ─── 4. Word → JPG ───────────────────────────────────────────────────────────
// Render isi dokumen ke canvas, tidak ada tambahan apapun

async function wordToJpg(file: File): Promise<ConversionResult> {
  const ab = await toArrayBuffer(file);
  const m = await import("mammoth");
  const { value: html } = await m.convertToHtml({ arrayBuffer: ab });

  type Block = { text: string; tag: string };
  const blocks: Block[] = [];
  const tagRe = /<(h[1-6]|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = tagRe.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    if (text) blocks.push({ tag, text });
  }

  const W = 900;
  const pX = 60;
  const maxW = W - pX * 2;

  // First pass: measure total height needed
  const tmp = document.createElement("canvas").getContext("2d")!;

  type RLine = {
    text: string;
    size: number;
    bold: boolean;
    spaceBefore: number;
  };
  const renderLines: RLine[] = [];

  for (const block of blocks) {
    const isH1 = block.tag === "h1";
    const isH2 = block.tag === "h2";
    const isH3 = block.tag === "h3";
    const isLi = block.tag === "li";

    const size = isH1 ? 28 : isH2 ? 22 : isH3 ? 18 : 16;
    const bold = isH1 || isH2 || isH3;
    const spaceBefore = isH1 ? 28 : isH2 ? 20 : isH3 ? 14 : 0;
    const textIn = isLi ? "• " + block.text : block.text;

    tmp.font = `${bold ? "bold " : ""}${size}px Georgia, serif`;
    const wrapped = wrapLine(tmp, textIn, maxW);
    wrapped.forEach((ln, i) =>
      renderLines.push({
        text: ln,
        size,
        bold,
        spaceBefore: i === 0 ? spaceBefore : 0,
      }),
    );
    renderLines.push({ text: "", size: 6, bold: false, spaceBefore: 0 }); // paragraph gap
  }

  const lineH = (ln: RLine) => ln.size + 8;
  const totalH = renderLines.reduce(
    (sum, ln) => sum + ln.spaceBefore + lineH(ln),
    0,
  );
  const H = Math.max(400, totalH + pX * 2);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Clean white background — no decorations
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  let curY = pX;
  for (const ln of renderLines) {
    curY += ln.spaceBefore;
    if (!ln.text) {
      curY += lineH(ln);
      continue;
    }
    ctx.fillStyle = "#1a1a1a";
    ctx.font = `${ln.bold ? "bold " : ""}${ln.size}px Georgia, serif`;
    ctx.fillText(ln.text, pX, curY + ln.size);
    curY += lineH(ln);
  }

  const out = file.name.replace(/\.docx?$/i, ".jpg");
  saveAs(await canvasToBlob(canvas), out);
  return { success: true, message: "Selesai!", fileName: out };
}

function wrapLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (ctx.measureText(next).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

// ─── 5. PDF → JPG ────────────────────────────────────────────────────────────
// Render setiap halaman PDF ke canvas, simpan sebagai JPG

async function pdfToJpg(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);
  const pdfjs = await getPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const total = doc.numPages;
  const blobs: Blob[] = [];

  for (let p = 1; p <= total; p++) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    blobs.push(await canvasToBlob(canvas, 0.95));
  }

  const base = file.name.replace(/\.pdf$/i, "");
  if (blobs.length === 1) {
    saveAs(blobs[0], `${base}.jpg`);
  } else {
    for (let i = 0; i < blobs.length; i++) {
      saveAs(blobs[i], `${base}-${i + 1}.jpg`);
    }
  }

  return {
    success: true,
    message: "Selesai!",
    fileName: blobs.length === 1 ? `${base}.jpg` : `${base}-1.jpg`,
  };
}

// ─── 6. PDF → Word ───────────────────────────────────────────────────────────
// Ekstrak teks asli per baris via pdf.js, susun ke Word tanpa dekorasi apapun

async function pdfToWord(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);
  const pdfjs = await getPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const total = doc.numPages;

  const children: Paragraph[] = [];

  for (let p = 1; p <= total; p++) {
    const page = await doc.getPage(p);
    const textContent = await page.getTextContent();

    // Group items by Y position (rounded to 3px grid to merge same-line items)
    const lineMap = new Map<number, { text: string; fontSize: number }[]>();
    for (const item of textContent.items) {
      if (!("str" in item)) continue;
      const it = item as { str: string; transform: number[]; height: number };
      const str = it.str;
      if (!str.trim()) continue;
      const yKey = Math.round(it.transform[5] / 3) * 3;
      if (!lineMap.has(yKey)) lineMap.set(yKey, []);
      lineMap.get(yKey)!.push({ text: str, fontSize: it.height || 12 });
    }

    // Sort top → bottom
    const sortedYs = [...lineMap.keys()].sort((a, b) => b - a);

    for (const y of sortedYs) {
      const items = lineMap.get(y)!;
      const lineText = items
        .map((i) => i.text)
        .join("")
        .trim();
      if (!lineText) continue;

      // Detect heading by font size heuristic
      const avgSize = items.reduce((s, i) => s + i.fontSize, 0) / items.length;
      const isH1 = avgSize >= 18;
      const isH2 = avgSize >= 14 && avgSize < 18;

      children.push(
        new Paragraph({
          heading: isH1
            ? HeadingLevel.HEADING_1
            : isH2
              ? HeadingLevel.HEADING_2
              : undefined,
          children: [
            new TextRun({
              text: lineText,
              bold: isH1 || isH2,
              size: Math.round(avgSize * 2), // docx uses half-points
            }),
          ],
        }),
      );
    }

    // Page break between pages (except last)
    if (p < total) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: "", break: 1 })],
        }),
      );
    }
  }

  const wordDoc = new Document({ sections: [{ children }] });
  const out = file.name.replace(/\.pdf$/i, ".docx");
  saveAs(await Packer.toBlob(wordDoc), out);
  return { success: true, message: "Selesai!", fileName: out };
}

// ─── Dispatcher ───────────────────────────────────────────────────────────────

export async function convertFile(
  file: File,
  type: ConversionType,
): Promise<ConversionResult> {
  try {
    switch (type) {
      case "jpg-to-pdf":
        return await jpgToPdf(file);
      case "jpg-to-word":
        return await jpgToWord(file);
      case "word-to-pdf":
        return await wordToPdf(file);
      case "word-to-jpg":
        return await wordToJpg(file);
      case "pdf-to-jpg":
        return await pdfToJpg(file);
      case "pdf-to-word":
        return await pdfToWord(file);
      default:
        return { success: false, message: "Tipe konversi tidak dikenal." };
    }
  } catch (e) {
    console.error(e);
    return {
      success: false,
      message: e instanceof Error ? e.message : "Ada yang error, coba lagi.",
    };
  }
}
