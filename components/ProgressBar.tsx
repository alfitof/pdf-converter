"use client";

import { ConversionMode } from "@/lib/converter";

const PHRASES = [
  "Mengaduk bahan-bahannya... 🧪",
  "Mewarnai halamannya... 🖌️",
  "Merapikan pojok-pojoknya... 📐",
  "Hampir jadi, sabar ya! ☕",
  "Satu detik lagi... jangan kemana-mana! 🙏",
];

interface Props {
  progress: number;
  mode: ConversionMode;
}

export default function ProgressBar({ progress, mode }: Props) {
  const pct = Math.min(Math.round(progress), 100);
  const phrase = PHRASES[Math.min(Math.floor(pct / 22), PHRASES.length - 1)];

  return (
    <div className="card" style={{ padding: "28px 24px" }}>
      {/* Spinning pencil */}
      <div style={{ textAlign: "center", marginBottom: 14 }}>
        <span
          style={{ fontSize: 44, display: "inline-block" }}
          className="spin-pencil"
        >
          ✏️
        </span>
      </div>

      <p
        style={{
          fontFamily: "var(--display)",
          fontSize: 17,
          color: mode.hex,
          textAlign: "center",
          marginBottom: 20,
          minHeight: 28,
        }}
      >
        {phrase}
      </p>

      {/* Bar track */}
      <div
        style={{
          background: mode.pastel,
          border: `1.5px solid ${mode.hex}44`,
          borderRadius: 8,
          height: 22,
          overflow: "hidden",
          marginBottom: 10,
          position: "relative",
        }}
      >
        <div
          className="ink-bar"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${mode.hex}cc, ${mode.hex})`,
            boxShadow: `inset 0 -2px 0 ${mode.hex}66`,
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span
          style={{
            fontFamily: "var(--body)",
            fontSize: 12,
            color: "var(--ink-mute)",
          }}
        >
          Lagi diproses...
        </span>
        <span
          style={{
            fontFamily: "var(--display)",
            fontSize: 14,
            color: mode.hex,
          }}
        >
          {pct}%
        </span>
      </div>
    </div>
  );
}
