import { ImageResponse } from "next/og";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = `${SITE_NAME} | ${AUTHOR_NAME}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F9F8FF",
          padding: "72px 80px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 16,
            height: "100%",
            backgroundColor: "#4F46E5",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              backgroundColor: "#4F46E5",
              display: "flex",
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              backgroundColor: "#E11D48",
              display: "flex",
            }}
          />
          <div
            style={{
              fontSize: 28,
              color: "#4F46E5",
              letterSpacing: 2,
              fontWeight: 600,
            }}
          >
            {SITE_NAME}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div
            style={{
              fontSize: 72,
              lineHeight: 1.05,
              color: "#1E1B4B",
              fontWeight: 700,
            }}
          >
            {AUTHOR_NAME}
          </div>
          <div
            style={{
              fontSize: 32,
              color: "#4338CA",
              fontWeight: 500,
            }}
          >
            Software Engineer and Full-Stack Developer
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              height: 8,
              width: 180,
              backgroundColor: "#E11D48",
              display: "flex",
            }}
          />
          <div
            style={{
              fontSize: 24,
              color: "#4F46E5",
            }}
          >
            {host}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
