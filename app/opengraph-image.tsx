import { ImageResponse } from "next/og";

export const alt = "Bartlett FC Matchday Desk";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: "#F2EDDE",
        color: "#151610",
        fontFamily: "Arial, Helvetica, sans-serif",
        padding: 36,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.22,
          backgroundImage:
            "linear-gradient(rgba(21,22,16,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(21,22,16,.16) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          border: "8px solid #0051D3",
          boxShadow: "inset 0 0 0 7px #F2EDDE, inset 0 0 0 11px #B59410",
          padding: "58px 64px",
        }}
      >
        <div
          style={{
            width: "68%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 5,
              color: "#0051D3",
            }}
          >
            CLUB DISPATCH · EST. 2019
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 82,
                lineHeight: 0.95,
                fontWeight: 900,
                letterSpacing: -4,
                color: "#0051D3",
              }}
            >
              BARTLETT FC
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                paddingTop: 22,
                borderTop: "7px solid #B59410",
                fontSize: 65,
                lineHeight: 0.95,
                fontWeight: 900,
                letterSpacing: -3,
              }}
            >
              MATCHDAY DESK
            </div>
          </div>

          <div
            style={{
              display: "flex",
              paddingTop: 18,
              borderTop: "4px solid #0051D3",
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 3,
            }}
          >
            FIXTURES · KICKOFF · TABLE
          </div>
        </div>

        <div
          style={{
            marginLeft: 52,
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0051D3",
            border: "5px solid #151610",
            boxShadow: "10px 10px 0 #B59410",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: "white",
            }}
          >
            <span style={{ fontSize: 90, fontWeight: 900, letterSpacing: -7 }}>BFC</span>
            <span style={{ marginTop: 10, fontSize: 19, fontWeight: 800, letterSpacing: 6 }}>
              2019
            </span>
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
