import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name} — Business Data, Financial Models, SPSS & Presentation Studio`;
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
          padding: "40px",
          backgroundColor: "#FAFAF8",
          color: "#18181B",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "52px 56px",
            backgroundColor: "#FFFFFF",
            borderRadius: "20px",
            border: "1px solid #E6E4DF",
          }}
        >
          {/* Top Brand Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "24px",
              borderBottom: "1px solid #E6E4DF",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  backgroundColor: "#18181B",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  fontWeight: 700,
                }}
              >
                TF
              </div>
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "#18181B",
                }}
              >
                {BRAND.name}
              </span>
            </div>

            <span
              style={{
                fontSize: "16px",
                fontFamily: "monospace",
                color: "#71717A",
              }}
            >
              {host}
            </span>
          </div>

          {/* Center Value Proposition */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              maxWidth: "960px",
            }}
          >
            <div
              style={{
                fontSize: "54px",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.03em",
                color: "#18181B",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span>Business Documentation,</span>
              <span>Financial Models &amp; Data Studio.</span>
            </div>
            <div
              style={{
                fontSize: "22px",
                color: "#52525B",
                lineHeight: 1.5,
                display: "flex",
              }}
            >
              Excel Models · Financial Analysis · SPSS Statistics · Document Formatting · Pitch Decks
            </div>
          </div>

          {/* Bottom Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "22px",
              borderTop: "1px solid #E6E4DF",
              fontSize: "16px",
              color: "#52525B",
            }}
          >
            <div style={{ display: "flex", gap: "16px", fontFamily: "monospace" }}>
              <span>Excel</span>
              <span>·</span>
              <span>SPSS</span>
              <span>·</span>
              <span>Word</span>
              <span>·</span>
              <span>Canva</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#18181B",
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "999px",
                  backgroundColor: "#06C755",
                }}
              />
              <span>Confidential · On-Time Delivery</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
