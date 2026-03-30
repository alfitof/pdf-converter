"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import confetti from "canvas-confetti";
import { MODES, ConversionMode, convertFile } from "@/lib/converter";
import DropZone from "./DropZone";
import ConvertButton from "./ConvertButton";
import ProgressBar from "./ProgressBar";
import ResultCard from "./ResultCard";

export type AppStatus = "idle" | "ready" | "converting" | "done" | "error";

export default function ModeSelector() {
  const [mode, setMode] = useState<ConversionMode>(MODES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<AppStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [resultMsg, setResultMsg] = useState("");
  const [resultFile, setResultFile] = useState("");

  const acceptMap: Record<string, string[]> = {};
  mode.accept.split(",").forEach((ext) => {
    const mime =
      ext === ".pdf"
        ? "application/pdf"
        : [".jpg", ".jpeg"].includes(ext)
          ? "image/jpeg"
          : ext === ".png"
            ? "image/png"
            : ext === ".docx"
              ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              : ext === ".doc"
                ? "application/msword"
                : "*/*";
    if (!acceptMap[mime]) acceptMap[mime] = [];
    acceptMap[mime].push(ext);
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (!accepted.length) return;
    setFile(accepted[0]);
    setStatus("ready");
    setResultMsg("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptMap,
    maxFiles: 1,
  });

  const handleConvert = async () => {
    if (!file) return;
    setStatus("converting");
    setProgress(0);
    const iv = setInterval(() => {
      setProgress((p) => {
        if (p >= 80) {
          clearInterval(iv);
          return 80;
        }
        return p + Math.random() * 13;
      });
    }, 200);
    const result = await convertFile(file, mode.type);
    clearInterval(iv);
    setProgress(100);
    setTimeout(() => {
      if (result.success) {
        setStatus("done");
        setResultMsg(result.message ?? "Sukses!");
        setResultFile(result.fileName ?? "");
        confetti({
          particleCount: 120,
          spread: 75,
          origin: { y: 0.55 },
          colors: [
            "#e85d75",
            "#d4a017",
            "#7b5ea7",
            "#5a9e7a",
            "#e07040",
            "#d65c8a",
          ],
        });
      } else {
        setStatus("error");
        setResultMsg(result.message ?? "Error.");
      }
    }, 300);
  };

  const handleReset = () => {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setResultMsg("");
    setResultFile("");
  };

  const handleModeChange = (m: ConversionMode) => {
    setMode(m);
    handleReset();
  };

  return (
    <div
      className="relative z-10"
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "0 16px",
        paddingBottom: 48,
      }}
    >
      {/* ── Step 1 ── */}
      <section
        className="slide-up"
        style={{ marginBottom: 28, animationDelay: "0ms" }}
      >
        <StepLabel n="01" text="Pilih mode konversi" />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 14,
          }}
        >
          {MODES.map((m) => {
            const active = m.type === mode.type;
            return (
              <button
                key={m.type}
                onClick={() => handleModeChange(m)}
                className="stamp"
                style={{
                  padding: "18px 14px",
                  flexDirection: "column",
                  gap: 7,
                  background: active ? m.pastel : "white",
                  color: active ? m.hex : "var(--ink-mute)",
                  borderColor: active ? m.hex : "var(--border)",
                  boxShadow: active
                    ? `3px 4px 0 ${m.hex}44`
                    : "2px 3px 0 var(--border2)",
                  transform: active
                    ? "rotate(-0.6deg) translateY(-1px)"
                    : undefined,
                }}
              >
                <span style={{ fontSize: 26 }}>{m.emoji}</span>
                <span
                  style={{
                    fontFamily: "var(--display)",
                    fontSize: 13,
                    lineHeight: 1.35,
                    textAlign: "center",
                    color: active ? m.hex : "var(--ink-soft)",
                  }}
                >
                  {m.label}
                </span>
                {active && (
                  <span
                    style={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      background: m.hex,
                      color: "white",
                      borderRadius: "50%",
                      width: 20,
                      height: 20,
                      fontSize: 11,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      boxShadow: "1px 2px 0 rgba(0,0,0,0.15)",
                    }}
                  >
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Step 2 ── */}
      <section
        className="slide-up"
        style={{ marginBottom: 28, animationDelay: "90ms" }}
      >
        <StepLabel n="02" text="Upload filenya" />
        <DropZone
          getRootProps={getRootProps}
          getInputProps={getInputProps}
          isDragActive={isDragActive}
          file={file}
          mode={mode}
        />
      </section>

      {/* ── Step 3 ── */}
      <section className="slide-up" style={{ animationDelay: "180ms" }}>
        <StepLabel n="03" text="Eksekusi!" />

        {status === "idle" && (
          <div
            style={{
              padding: "20px 24px",
              textAlign: "center",
              border: "2px dashed var(--border)",
              borderRadius: 14,
              background: "white",
            }}
          >
            <span
              style={{
                fontFamily: "var(--display)",
                fontSize: 15,
                color: "var(--ink-mute)",
              }}
            >
              ← Upload file dulu, ya! 😊
            </span>
          </div>
        )}

        {status === "ready" && (
          <ConvertButton mode={mode} onClick={handleConvert} />
        )}
        {status === "converting" && (
          <ProgressBar progress={progress} mode={mode} />
        )}
        {(status === "done" || status === "error") && (
          <ResultCard
            status={status}
            message={resultMsg}
            fileName={resultFile}
            mode={mode}
            onReset={handleReset}
          />
        )}
      </section>
    </div>
  );
}

function StepLabel({ n, text }: { n: string; text: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
      }}
    >
      <span
        style={{
          fontFamily: "var(--display)",
          fontSize: 11,
          background: "var(--ink)",
          color: "white",
          borderRadius: 6,
          padding: "3px 9px",
          letterSpacing: "0.04em",
          lineHeight: 1.4,
        }}
      >
        {n}
      </span>
      <span
        style={{
          fontFamily: "var(--display)",
          fontSize: 17,
          color: "var(--ink-soft)",
        }}
      >
        {text}
      </span>
    </div>
  );
}
