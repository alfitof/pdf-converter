"use client";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1.5px solid var(--border)",
        background: "white",
        position: "relative",
        zIndex: 10,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {[
            { text: "100% Gratis", bg: "#fef9e0", color: "#d4a017" },
            { text: "Privat & Aman", bg: "#e8f7ef", color: "#5a9e7a" },
            { text: "Tanpa Daftar", bg: "#f0eaff", color: "#7b5ea7" },
            { text: "Browser Only", bg: "#fde8ec", color: "#e85d75" },
          ].map((s) => (
            <span
              key={s.text}
              className="sticker-badge"
              style={{
                background: s.bg,
                color: s.color,
                borderColor: s.color + "55",
                fontSize: 11,
              }}
            >
              {s.text}
            </span>
          ))}
        </div>

        <p
          style={{
            fontFamily: "var(--display)",
            fontSize: 13,
            color: "var(--ink-mute)",
            textAlign: "center",
          }}
        >
          Dibuat dengan <span style={{ color: "var(--stamp-r)" }}>♥</span> oleh{" "}
          <strong style={{ color: "var(--stamp-r)" }}>PDF Converter</strong> ·
          File kamu nggak kemana-mana 🔒
        </p>
      </div>
    </footer>
  );
}
