"use client";

import { ConversionMode } from "@/lib/converter";

interface Props {
  getRootProps: () => React.HTMLAttributes<HTMLDivElement>;
  getInputProps: () => React.InputHTMLAttributes<HTMLInputElement>;
  isDragActive: boolean;
  file: File | null;
  mode: ConversionMode;
}

export default function DropZone({
  getRootProps,
  getInputProps,
  isDragActive,
  file,
  mode,
}: Props) {
  const hasFile = !!file && !isDragActive;

  return (
    <div
      {...getRootProps()}
      className={`dropzone-area ${isDragActive ? "drag-over" : ""} ${hasFile ? "has-file" : ""}`}
      style={{
        minHeight: 200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        cursor: "pointer",
        padding: "36px 24px",
        textAlign: "center",
        borderColor: hasFile
          ? mode.hex
          : isDragActive
            ? "var(--stamp-g)"
            : undefined,
        background: hasFile
          ? mode.pastel + "88"
          : isDragActive
            ? "#e8f7ef88"
            : undefined,
        transition: "all 0.2s ease",
      }}
    >
      <input {...getInputProps()} />
      {isDragActive && <DragState />}
      {hasFile && <FileState file={file!} mode={mode} />}
      {!isDragActive && !hasFile && <EmptyState mode={mode} />}
    </div>
  );
}

function EmptyState({ mode }: { mode: ConversionMode }) {
  return (
    <>
      <div className="bounce-stamp" style={{ fontSize: 52 }}>
        {mode.emoji}
      </div>
      <div>
        <p
          style={{
            fontFamily: "var(--display)",
            fontSize: 20,
            color: "var(--ink)",
            marginBottom: 6,
          }}
        >
          Taruh file di sini!
        </p>
        <p
          style={{
            fontFamily: "var(--body)",
            fontSize: 14,
            color: "var(--ink-mute)",
          }}
        >
          atau klik untuk pilih file
        </p>
      </div>
      <span
        className="sticker-badge"
        style={{
          background: mode.pastel,
          color: mode.hex,
          borderColor: mode.hex + "66",
        }}
      >
        {mode.emoji} {mode.accept.toUpperCase()}
      </span>
    </>
  );
}

function DragState() {
  return (
    <>
      <div className="shake" style={{ fontSize: 52 }}>
        🎯
      </div>
      <p
        style={{
          fontFamily: "var(--display)",
          fontSize: 22,
          color: "var(--stamp-g)",
        }}
      >
        Lepas sekarang!
      </p>
    </>
  );
}

function FileState({ file, mode }: { file: File; mode: ConversionMode }) {
  return (
    <div
      className="pop-stamp"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ fontSize: 48 }}>📌</div>
      <p
        style={{ fontFamily: "var(--display)", fontSize: 18, color: mode.hex }}
      >
        Siap dikonversi!
      </p>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "white",
          border: `1.5px solid ${mode.hex}`,
          borderRadius: 8,
          padding: "7px 16px",
          fontFamily: "var(--body)",
          fontSize: 13,
          color: "var(--ink)",
          boxShadow: `2px 2px 0 ${mode.hex}44`,
          maxWidth: "100%",
        }}
      >
        <span>📎</span>
        <span
          style={{
            maxWidth: 260,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {file.name}
        </span>
        <span
          style={{
            color: "var(--ink-mute)",
            fontSize: 11,
            whiteSpace: "nowrap",
          }}
        >
          {(file.size / 1024).toFixed(1)} KB
        </span>
      </div>
      <p
        style={{
          fontSize: 12,
          color: "var(--ink-mute)",
          fontFamily: "var(--body)",
        }}
      >
        Klik atau drag untuk ganti file
      </p>
    </div>
  );
}
