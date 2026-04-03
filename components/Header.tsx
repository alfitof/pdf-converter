"use client";

const FEATURE_TAGS = [
  {
    emoji: "✨",
    text: "100% Gratis",
    bg: "#fef9e0",
    color: "#d4a017",
    delay: "0ms",
  },
  {
    emoji: "🔒",
    text: "Privat & Aman",
    bg: "#e8f7ef",
    color: "#5a9e7a",
    delay: "80ms",
  },
  {
    emoji: "⚡",
    text: "Tanpa Login",
    bg: "#fde8ec",
    color: "#e85d75",
    delay: "160ms",
  },
  {
    emoji: "🌐",
    text: "Browser Only",
    bg: "#f0eaff",
    color: "#7b5ea7",
    delay: "240ms",
  },
];

const FORMAT_PILLS = [
  { emoji: "📄", text: "PDF", bg: "#fde8ec", color: "#e85d75" },
  { emoji: "🖼️", text: "JPG", bg: "#f0eaff", color: "#7b5ea7" },
  { emoji: "📝", text: "Word", bg: "#e8f7ef", color: "#5a9e7a" },
];

export default function Header() {
  return (
    <header
      className="relative z-10"
      style={{ paddingTop: 48, paddingBottom: 32 }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 16px" }}>
        {/* Logo row */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            marginBottom: 20,
          }}
        >
          <div className="float-gentle" style={{ fontSize: 56, lineHeight: 1 }}>
            ✏️
          </div>

          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: "clamp(2.8rem, 7vw, 4.2rem)",
              color: "var(--ink)",
              lineHeight: 1,
              letterSpacing: "0.01em",
              textAlign: "center",
            }}
          >
            PDF<span style={{ color: "var(--stamp-r)" }}>Converter</span>
          </h1>

          {/* Hand-drawn underline */}
          <div
            style={{
              height: 5,
              borderRadius: 3,
              background: `linear-gradient(90deg, var(--stamp-r), var(--stamp-pk))`,
              opacity: 0.55,
              animation: "draw-line 0.7s ease 0.2s forwards",
              width: 0,
            }}
          />

          <p
            style={{
              fontFamily: "var(--body)",
              fontSize: 15,
              color: "var(--ink-mute)",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            Konversi file, secantik catatan buku! 🍓
          </p>
        </div>

        {/* Format pills */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
            marginBottom: 24,
            flexWrap: "wrap",
          }}
        >
          {FORMAT_PILLS.map((p, i) => (
            <span
              key={p.text}
              className="sticker-badge"
              style={{
                background: p.bg,
                color: p.color,
                borderColor: p.color + "55",
                fontSize: 13,
                animation: `tag-pop 0.4s ease ${i * 80}ms both`,
              }}
            >
              {p.emoji} {p.text}
            </span>
          ))}
          <span
            style={{ color: "var(--ink-mute)", fontSize: 18, lineHeight: 1 }}
          >
            ↔
          </span>
          <span
            style={{
              fontFamily: "var(--display)",
              fontSize: 13,
              color: "var(--ink-mute)",
            }}
          >
            semua arah!
          </span>
        </div>

        {/* Feature tags — grid, no marquee */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 8,
            padding: "16px",
            background: "white",
            border: "1.5px solid var(--border)",
            borderRadius: 14,
            boxShadow: "2px 3px 0 var(--border2)",
          }}
        >
          {FEATURE_TAGS.map((tag) => (
            <div
              key={tag.text}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                padding: "10px 6px",
                borderRadius: 10,
                background: tag.bg,
                animation: `tag-pop 0.4s ease ${tag.delay} both`,
              }}
            >
              <span style={{ fontSize: 22 }}>{tag.emoji}</span>
              <span
                style={{
                  fontFamily: "var(--display)",
                  fontSize: 11,
                  color: tag.color,
                  textAlign: "center",
                  lineHeight: 1.3,
                }}
              >
                {tag.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
