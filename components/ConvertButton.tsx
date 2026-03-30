"use client";

import { ConversionMode } from "@/lib/converter";

interface Props {
  mode: ConversionMode;
  onClick: () => void;
}

export default function ConvertButton({ mode, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="stamp"
      style={{
        width: "100%",
        padding: "20px 24px",
        background: mode.hex,
        color: "white",
        borderColor: mode.hex,
        boxShadow: `4px 5px 0 ${mode.hex}66`,
        fontSize: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        borderRadius: 14,
        fontFamily: "var(--display)",
        letterSpacing: "0.02em",
      }}
    >
      <span style={{ fontSize: 26 }}>{mode.emoji}</span>
      Konversi Sekarang!
      <span style={{ fontSize: 26 }}>{mode.emoji}</span>
    </button>
  );
}
