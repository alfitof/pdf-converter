"use client";

import { PDFDocument, rgb } from "pdf-lib";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  HeadingLevel,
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function toArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as ArrayBuffer);
    r.onerror = rej;
    r.readAsArrayBuffer(file);
  });
}

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality = 0.93,
): Promise<Blob> {
  return new Promise((res) =>
    canvas.toBlob((b) => res(b!), "image/jpeg", quality),
  );
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? current + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ── 1. JPG/PNG → PDF (real embed) ────────────────────────────────────────────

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
  return {
    success: true,
    message: "Gambar berhasil dijadikan PDF! 🎉",
    fileName: out,
  };
}

// ── 2. JPG/PNG → Word (real image embed) ─────────────────────────────────────

async function jpgToWord(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);
  const ext = /\.png$/i.test(file.name) ? "png" : "jpg";

  // Get natural image dimensions via Image element
  const dims = await new Promise<{ w: number; h: number }>((res) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      res({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  // Scale to max 500px wide keeping aspect ratio
  const maxW = 500;
  const scale = Math.min(1, maxW / dims.w);
  const dW = Math.round(dims.w * scale);
  const dH = Math.round(dims.h * scale);

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun({ text: file.name, bold: true })],
          }),
          new Paragraph({ children: [new TextRun({ text: "" })] }),
          new Paragraph({
            children: [
              new ImageRun({
                data: new Uint8Array(buf),
                transformation: { width: dW, height: dH },
                type: ext as "jpg" | "png",
              }),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: "" })] }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Dikonversi oleh FileFunnel  •  ${new Date().toLocaleString("id-ID")}`,
                italics: true,
                color: "888888",
                size: 18,
              }),
            ],
          }),
        ],
      },
    ],
  });

  const out = file.name.replace(/\.(jpe?g|png)$/i, ".docx");
  saveAs(await Packer.toBlob(doc), out);
  return {
    success: true,
    message: "Gambar berhasil dijadikan Word! 📝",
    fileName: out,
  };
}

// ── 3. Word → PDF (real text extraction via mammoth) ─────────────────────────

async function wordToPdf(file: File): Promise<ConversionResult> {
  let text = "";
  try {
    const m = await import("mammoth");
    const ab = await toArrayBuffer(file);
    text = (await m.extractRawText({ arrayBuffer: ab })).value;
  } catch {
    text = `[Tidak bisa mengekstrak teks dari ${file.name}]`;
  }

  const pdf = await PDFDocument.create();
  const W = 595,
    H = 842; // A4
  const marginX = 48,
    marginTop = 100,
    marginBottom = 52;
  const lineH = 17,
    fontSize = 10.5;
  const maxW = W - marginX * 2;

  // Split all text into render-ready lines
  const rawLines = text.split("\n");
  const allLines: { text: string; bold: boolean }[] = [];

  // Use a temporary canvas to measure text width
  const tmpCanvas = document.createElement("canvas");
  const tmpCtx = tmpCanvas.getContext("2d")!;
  tmpCtx.font = `${fontSize}px sans-serif`;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      allLines.push({ text: "", bold: false });
      continue;
    }
    // Detect heading: short line, no period at end → bold
    const isBold = trimmed.length < 60 && !trimmed.endsWith(".");
    // Word-wrap
    const wrapped = wrapText(tmpCtx, trimmed, maxW);
    for (const ln of wrapped)
      allLines.push({ text: ln, bold: isBold && ln === wrapped[0] });
  }

  // Paginate
  const usableH = H - marginTop - marginBottom;
  const linesPerPage = Math.floor(usableH / lineH);
  const pages: { text: string; bold: boolean }[][] = [];
  for (let i = 0; i < allLines.length; i += linesPerPage) {
    pages.push(allLines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([]);

  for (let pi = 0; pi < pages.length; pi++) {
    const page = pdf.addPage([W, H]);

    // Header bar
    page.drawRectangle({
      x: 0,
      y: H - 56,
      width: W,
      height: 56,
      color: hexToRgb("#5a9e7a"),
    });
    page.drawText("FileFunnel", {
      x: marginX,
      y: H - 34,
      size: 18,
      color: rgb(1, 1, 1),
    });
    page.drawText(
      file.name.length > 60 ? file.name.slice(0, 57) + "…" : file.name,
      {
        x: marginX,
        y: H - 52,
        size: 8,
        color: rgb(0.85, 0.97, 0.9),
      },
    );

    // Content
    const chunk = pages[pi];
    chunk.forEach((ln, idx) => {
      if (!ln.text) return;
      const y = H - marginTop - idx * lineH;
      page.drawText(ln.text, {
        x: marginX,
        y,
        size: ln.bold ? fontSize + 1 : fontSize,
        color: ln.bold ? hexToRgb("#2c1a0e") : hexToRgb("#3d2d20"),
      });
    });

    // Footer
    page.drawRectangle({
      x: 0,
      y: 0,
      width: W,
      height: marginBottom - 6,
      color: hexToRgb("#f7ede0"),
    });
    page.drawText(
      `Halaman ${pi + 1} dari ${pages.length}  •  Dibuat oleh FileFunnel`,
      {
        x: marginX,
        y: 16,
        size: 8,
        color: hexToRgb("#b89880"),
      },
    );
  }

  const bytes = await pdf.save();
  const out = file.name.replace(/\.docx?$/i, ".pdf");
  saveAs(
    new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
    out,
  );
  return {
    success: true,
    message: `Word berhasil dijadikan PDF (${pages.length} halaman)! 🎉`,
    fileName: out,
  };
}

// ── 4. Word → JPG (render teks ke canvas, beneran) ───────────────────────────

async function wordToJpg(file: File): Promise<ConversionResult> {
  let text = "";
  try {
    const m = await import("mammoth");
    const ab = await toArrayBuffer(file);
    text = (await m.extractRawText({ arrayBuffer: ab })).value;
  } catch {
    text = `[Tidak bisa mengekstrak teks dari ${file.name}]`;
  }

  const W = 900,
    paddingX = 52,
    paddingTop = 100;
  const lineH = 24,
    fontSize = 15;
  const maxW = W - paddingX * 2;

  // Measure & wrap all lines
  const tmpCanvas = document.createElement("canvas");
  const tmpCtx = tmpCanvas.getContext("2d")!;
  tmpCtx.font = `${fontSize}px Georgia, serif`;

  const rawLines = text.split("\n");
  const renderLines: { text: string; bold: boolean }[] = [];
  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      renderLines.push({ text: "", bold: false });
      continue;
    }
    const isBold = trimmed.length < 70 && !trimmed.endsWith(".");
    const wrapped = wrapText(tmpCtx, trimmed, maxW);
    for (const ln of wrapped)
      renderLines.push({ text: ln, bold: isBold && ln === wrapped[0] });
  }

  const H = Math.max(600, paddingTop + renderLines.length * lineH + 80);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background: warm paper
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, W, H);
  // Ruled lines
  ctx.strokeStyle = "#e8d5c038";
  ctx.lineWidth = 1;
  for (let y = 28; y < H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Header
  const hGrad = ctx.createLinearGradient(0, 0, W, 0);
  hGrad.addColorStop(0, "#d65c8a");
  hGrad.addColorStop(1, "#e07040");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, W, 68);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 22px Georgia, serif`;
  ctx.fillText("FileFunnel", paddingX, 40);
  ctx.font = `13px Georgia, serif`;
  const nameDisplay =
    file.name.length > 70 ? file.name.slice(0, 67) + "…" : file.name;
  ctx.fillText(nameDisplay, paddingX, 60);

  // Content
  renderLines.forEach((ln, i) => {
    const y = paddingTop + i * lineH;
    if (!ln.text) return;
    ctx.fillStyle = ln.bold ? "#2c1a0e" : "#4a3728";
    ctx.font = ln.bold
      ? `bold ${fontSize + 1}px Georgia, serif`
      : `${fontSize}px Georgia, serif`;
    ctx.fillText(ln.text, paddingX, y);
  });

  // Footer
  ctx.fillStyle = "#f7ede0";
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillStyle = "#b89880";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(
    `Dibuat oleh FileFunnel  •  ${new Date().toLocaleString("id-ID")}`,
    paddingX,
    H - 14,
  );

  const out = file.name.replace(/\.docx?$/i, ".jpg");
  saveAs(await canvasToBlob(canvas), out);
  return {
    success: true,
    message: "Word berhasil dijadikan JPG! 🖼️",
    fileName: out,
  };
}

// ── 5. PDF → JPG (real render via pdf.js) ────────────────────────────────────

async function pdfToJpg(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);

  // Dynamically import pdfjs-dist
  const pdfjsLib = await import("pdfjs-dist");

  // Set worker — use CDN to avoid bundler issues
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url,
  ).toString();

  const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) })
    .promise;
  const totalPages = pdfDoc.numPages;
  const blobs: Blob[] = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const scale = 2.0; // 2x for crisp output
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d")!;

    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    blobs.push(await canvasToBlob(canvas, 0.95));
  }

  // Single page → save as-is; multiple pages → save each
  const baseName = file.name.replace(/\.pdf$/i, "");
  if (blobs.length === 1) {
    saveAs(blobs[0], `${baseName}.jpg`);
  } else {
    for (let i = 0; i < blobs.length; i++) {
      saveAs(blobs[i], `${baseName}-halaman-${i + 1}.jpg`);
    }
  }

  return {
    success: true,
    message: `PDF berhasil dijadikan ${blobs.length} file JPG! 🖼️`,
    fileName:
      blobs.length === 1
        ? `${baseName}.jpg`
        : `${baseName}-halaman-1.jpg … (${blobs.length} file)`,
  };
}

// ── 6. PDF → Word (real text extraction via pdf.js getTextContent) ────────────

async function pdfToWord(file: File): Promise<ConversionResult> {
  const buf = await toArrayBuffer(file);

  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url,
  ).toString();

  const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) })
    .promise;
  const totalPages = pdfDoc.numPages;
  const docChildren: Paragraph[] = [];

  // Title
  docChildren.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: file.name, bold: true })],
    }),
    new Paragraph({ children: [new TextRun({ text: "" })] }),
  );

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Group items into lines by approximate Y position
    const lineMap = new Map<number, string[]>();
    for (const item of textContent.items) {
      if (!("str" in item)) continue;
      const y =
        Math.round((item as { transform: number[] }).transform[5] / 5) * 5;
      if (!lineMap.has(y)) lineMap.set(y, []);
      lineMap.get(y)!.push((item as { str: string }).str);
    }

    // Sort lines top-to-bottom (Y descending in PDF coords)
    const sortedYs = [...lineMap.keys()].sort((a, b) => b - a);

    // Page heading
    if (totalPages > 1) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          children: [
            new TextRun({
              text: `— Halaman ${pageNum} —`,
              color: "888888",
              italics: true,
            }),
          ],
        }),
      );
    }

    for (const y of sortedYs) {
      const lineText = lineMap.get(y)!.join(" ").trim();
      if (!lineText) continue;
      docChildren.push(
        new Paragraph({
          children: [new TextRun({ text: lineText, size: 22 })],
        }),
      );
    }

    docChildren.push(new Paragraph({ children: [new TextRun({ text: "" })] }));
  }

  // Footer
  docChildren.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Dikonversi oleh FileFunnel  •  ${new Date().toLocaleString("id-ID")}  •  ${totalPages} halaman`,
          italics: true,
          color: "888888",
          size: 18,
        }),
      ],
    }),
  );

  const doc = new Document({ sections: [{ children: docChildren }] });
  const out = file.name.replace(/\.pdf$/i, ".docx");
  saveAs(await Packer.toBlob(doc), out);
  return {
    success: true,
    message: `PDF berhasil dijadikan Word (${totalPages} halaman)! 📝`,
    fileName: out,
  };
}

// ── Dispatcher ────────────────────────────────────────────────────────────────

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
      message: `Error: ${e instanceof Error ? e.message : "Unknown error"}`,
    };
  }
}
