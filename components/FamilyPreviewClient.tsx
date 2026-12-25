"use client";

import dynamic from "next/dynamic";
import "@/src/family.css";

const Family = dynamic(() => import("@/src/Family"), {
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
      Loading Family preview…
    </div>
  ),
});

export function FamilyPreviewClient() {
  return (
    <div id="root">
      <Family />
    </div>
  );
}
