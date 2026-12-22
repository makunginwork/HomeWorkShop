import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name} — Academic, Excel, Accounting, SPSS & Presentation Studio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const host = BRAND.siteUrl.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          padding: "36px",
          backgroundColor: "#F7F5F0",
          color: "#161615",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Outer Editorial Hairline Frame */}
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 56px",
            backgroundColor: "#FCFBF8",
            border: "1.5px solid #161615",
          }}
        >
          {/* Top Masthead Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "24px",
              borderBottom: "1px solid rgba(22, 22, 21, 0.22)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: "10px",
                  height: "10px",
                  backgroundColor: "#B83A2D",
                }}
              />
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  letterSpacing: "-0.01em",
                  color: "#161615",
                }}
              >
                {BRAND.name}
              </span>
            </div>

            <span
              style={{
                fontSize: "16px",
                fontFamily: "monospace",
                color: "#5C5852",
                letterSpacing: "0.04em",
              }}
            >
              {host}
            </span>
          </div>

          {/* Center Calling Card Headline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              maxWidth: "960px",
            }}
          >
            <div
              style={{
                fontSize: "15px",
                fontFamily: "monospace",
                letterSpacing: "0.14em",
                color: "#B83A2D",
                textTransform: "uppercase",
                display: "flex",
              }}
            >
              EDITORIAL DOCUMENTATION &amp; DATA ATELIER
            </div>
            <div
              style={{
                fontSize: "60px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.025em",
                color: "#161615",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span>Academic, Financial &amp;</span>
              <span>Research Documentation.</span>
            </div>
            <div
              style={{
                fontSize: "22px",
                fontFamily: "system-ui, sans-serif",
                color: "#5C5852",
                lineHeight: 1.45,
                display: "flex",
              }}
            >
              Excel Models · Accounting · SPSS Research · Word Reports (APA) · Pitch Decks
            </div>
          </div>

          {/* Bottom Ledger Specification Footer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "22px",
              borderTop: "1px solid rgba(22, 22, 21, 0.22)",
              fontFamily: "monospace",
              fontSize: "15px",
              color: "#5C5852",
            }}
          >
            <div style={{ display: "flex", gap: "24px" }}>
              <span>.XLSX</span>
              <span>.SAV</span>
              <span>.DOCX</span>
              <span>.PPTX</span>
            </div>
            <div style={{ display: "flex", color: "#161615", fontWeight: 600 }}>
              100% CONFIDENTIAL · ON-TIME DELIVERY
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
