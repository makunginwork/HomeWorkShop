import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "James Workspace — Academic, Excel, Accounting, SPSS & Presentation Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 45%, #1D4ED8 100%)",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #3B82F6, #6366F1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 800,
                boxShadow: "0 10px 25px rgba(59,130,246,0.4)",
              }}
            >
              JW
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                James Workspace
              </span>
              <span style={{ fontSize: "15px", color: "#93C5FD" }}>
                home-work-shop.vercel.app
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.16)",
              border: "1px solid rgba(52, 211, 153, 0.45)",
              color: "#6EE7B7",
              fontSize: "16px",
              fontWeight: 600,
              display: "flex",
            }}
          >
            100% Confidential & On-Time
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Academic, Data &amp; Business</span>
            <span style={{ color: "#60A5FA" }}>Documentation Studio</span>
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", lineHeight: 1.45, display: "flex" }}>
            Excel Financial Models · Accounting · SPSS Research · Word Reports · Canva Pitch Decks
          </div>
        </div>

        {/* Bottom Service Pills */}
        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {[
            "Excel (.xlsx)",
            "SPSS (.sav)",
            "Accounting & Finance",
            "Word Reports (APA)",
            "Canva & PPTX",
            "24/7 Order Tracking",
          ].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "10px 20px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                fontSize: "17px",
                fontWeight: 600,
                color: "#F8FAFC",
                display: "flex",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
