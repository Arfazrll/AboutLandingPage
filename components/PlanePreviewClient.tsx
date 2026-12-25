"use client";

import dynamic from "next/dynamic";
import "@/src/plane/plane.css";

const Plane = dynamic(() => import("@/src/plane/Plane"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: "13px",
        color: "#6b7280",
        background: "#ffffff",
      }}
    >
      Loading Plane preview…
    </div>
  ),
});

export function PlanePreviewClient() {
  return (
    <div id="plane-root">
      <Plane />
    </div>
  );
}
