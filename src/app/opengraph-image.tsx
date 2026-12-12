import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Site-wide social share card (Open Graph + Twitter). Rendered at build time
// to a 1200x630 PNG and inherited by every route that doesn't set its own
// openGraph/twitter images. See node_modules/next/dist/docs/.../opengraph-image.md
export const alt = "One Circle Solutions — Managed Security Services (MSSP)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(
    join(process.cwd(), "public/logo-white.png"),
    "base64",
  );
  const logoSrc = `data:image/png;base64,${logo}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#020617",
          backgroundImage:
            "radial-gradient(circle at 82% 16%, rgba(0,175,241,0.30), rgba(2,6,23,0) 46%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex" }}>
          <img src={logoSrc} width={168} height={76} alt="" />
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              letterSpacing: 4,
              color: "#38c6f6",
              fontWeight: 600,
            }}
          >
            MANAGED SECURITY · MSSP
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              fontSize: 70,
              lineHeight: 1.04,
              color: "#ffffff",
              fontWeight: 700,
              maxWidth: 980,
            }}
          >
            Managed security, run like it matters.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 28,
              lineHeight: 1.4,
              color: "#cbd5e1",
              maxWidth: 940,
            }}
          >
            24/7 detection &amp; response, vulnerability management, cloud
            security, and compliance.
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                width: 56,
                height: 4,
                backgroundColor: "#00aff1",
                marginRight: 18,
              }}
            />
            <div style={{ display: "flex", fontSize: 24, color: "#94a3b8" }}>
              MDR · SIEM · Vuln Mgmt · Cloud · IR · vCISO · Compliance
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              fontWeight: 700,
              color: "#38c6f6",
            }}
          >
            onecs.net
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
