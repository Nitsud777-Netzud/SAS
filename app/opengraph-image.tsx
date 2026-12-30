import { ImageResponse } from "next/og";

export const alt = "Students Against Surveillance — youth-led organizing in the Inland Empire, California";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "#f4f4ef",
          padding: "56px 72px",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: 3 }}>
            <span>S</span><span style={{ color: "#e11d2e" }}>.</span>
            <span>A</span><span style={{ color: "#e11d2e" }}>.</span>
            <span>S</span><span style={{ color: "#e11d2e" }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: 3, color: "#ff6672" }}>
            YOUTH-LED • INLAND EMPIRE • CALIFORNIA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, fontWeight: 900, lineHeight: 0.9, letterSpacing: -3 }}>
          <span>STUDENTS</span>
          <span style={{ display: "flex", alignSelf: "flex-start", margin: "10px 0", padding: "4px 22px 12px", background: "#e11d2e", color: "#fff" }}>AGAINST</span>
          <span>SURVEILLANCE.</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "2px solid #30302c", paddingTop: 22, fontSize: 22, fontWeight: 600, color: "#b7b7af" }}>
          <span>sas-ashen.vercel.app</span>
          <span>PRIVACY • TRANSPARENCY • STUDENT VOICE</span>
        </div>
      </div>
    ),
    size,
  );
}
