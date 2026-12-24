import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../../src/family.css";

export const metadata: Metadata = {
  title: "Family — Template preview",
  description:
    "Family — Your favorite crypto wallet. Captured template preview in Laman.",
};

export default function PreviewRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
