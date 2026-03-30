"use client";

import { ConversionMode } from "@/lib/converter";
import { AppStatus } from "./ModeSelector";

interface Props {
  status: AppStatus;
  message: string;
  fileName: string;
  mode: ConversionMode;
  onReset: () => void;
}

export default function ResultCard({
  status,
  message,
  fileName,
  mode,
  onReset,
}: Props) {
  const ok = status === "done";

  return (
    <div
      className="card pop-stamp"
      style={{
        padding: "36px 32px",
        textAlign: "center",
        borderColor: ok ? "var(--stamp-g)" : "var(--stamp-r)",
        boxShadow: ok ? "4px 5px 0 #5a9e7a55" : "4px 5px 0 #e85d7555",
      }}
    >
      {/* Icon */}
      <div style={{ fontSize: 56, marginBottom: 16, lineHeight: 1 }}>
        {ok ? "🎀" : "😭"}
      </div>

      {/* Title */}
      <h2
        style={{
          fontFamily: "var(--display)",
          fontSize: 28,
          color: ok ? "var(--stamp-g)" : "var(--stamp-r)",
          marginBottom: 10,
          lineHeight: 1.2,
        }}
      >
        {ok ? "Yeay, selesai!" : "Aduh, ada masalah!"}
      </h2>

      {/* Message */}
      <p
        style={{
          fontFamily: "var(--body)",
          fontSize: 15,
          color: "var(--ink-soft)",
          marginBottom: ok && fileName ? 20 : 28,
          lineHeight: 1.6,
        }}
      >
        {message}
      </p>

      {/* Filename chip — only on success */}
      {ok && fileName && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "#e8f7ef",
            border: "1.5px solid var(--stamp-g)",
            borderRadius: 10,
            padding: "10px 20px",
            marginBottom: 28,
            color: "var(--stamp-g)",
            fontFamily: "var(--body)",
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "2px 2px 0 #5a9e7a33",
            maxWidth: "100%",
          }}
        >
          <span style={{ fontSize: 16 }}>💾</span>
          <span
            style={{
              maxWidth: 340,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {fileName}
          </span>
          <span
            style={{
              color: "var(--ink-mute)",
              fontSize: 12,
              fontWeight: 400,
              whiteSpace: "nowrap",
            }}
          >
            tersimpan!
          </span>
        </div>
      )}

      {/* Divider */}
      <div
        style={{
          height: 1,
          background: "var(--border)",
          marginBottom: 24,
          borderRadius: 1,
        }}
      />

      {/* Actions */}
      <div
        style={{
          display: "flex",
          gap: 12,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {/* Primary: convert another */}
        <button
          onClick={onReset}
          className="stamp"
          style={{
            padding: "13px 28px",
            background: ok ? "var(--stamp-g)" : "var(--stamp-r)",
            color: "white",
            borderColor: ok ? "var(--stamp-g)" : "var(--stamp-r)",
            boxShadow: ok ? "3px 4px 0 #5a9e7a55" : "3px 4px 0 #e85d7555",
            fontFamily: "var(--display)",
            fontSize: 16,
          }}
        >
          🔄 Konversi Lagi
        </button>

        {/* Secondary: convert same mode */}
        <button
          onClick={() => {
            // reset file only, keep mode
            window.location.reload();
          }}
          className="stamp"
          style={{
            padding: "13px 28px",
            background: "white",
            color: "var(--ink-soft)",
            borderColor: "var(--border2)",
            boxShadow: "3px 4px 0 var(--border2)",
            fontFamily: "var(--display)",
            fontSize: 16,
          }}
        >
          🏠 Mulai Ulang
        </button>
      </div>
    </div>
  );
}
