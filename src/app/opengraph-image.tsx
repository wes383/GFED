import { ImageResponse } from "next/og";
import { OG_FONT, OG_FONTS } from "@/lib/og";

export const alt = "GFED — Every rating and honour of a film";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BRAND = "#74bcc8";
const TEXT = "#f2f3f5";
const MUTED = "#a4a9b0";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0b0c0d",
        backgroundImage:
          "linear-gradient(135deg, #0e1517 0%, #0b0c0d 46%, #0b0c0d 100%)",
        fontFamily: OG_FONT,
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -60,
          top: -160,
          display: "flex",
          fontSize: 620,
          fontWeight: 700,
          lineHeight: 1,
          color: "rgba(116,188,200,0.07)",
        }}
      >
        G
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 21,
            fontWeight: 600,
            letterSpacing: "0.2em",
            color: "#ffffff",
          }}
        >
          GFED
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
              color: TEXT,
            }}
          >
            Every rating
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 4,
              fontSize: 96,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
              color: TEXT,
            }}
          >
            and honour
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 4,
              fontSize: 96,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
              color: BRAND,
            }}
          >
            of a film.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 19, color: MUTED }}>
            Film records · ratings · awards · list rankings
          </div>
          <div style={{ display: "flex", fontSize: 19, color: MUTED }}>
            A global film index
          </div>
        </div>
      </div>
    </div>,
    { ...size, fonts: OG_FONTS },
  );
}
