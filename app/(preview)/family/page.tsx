import type { Metadata } from "next";
import { FamilyPreviewClient } from "@/components/FamilyPreviewClient";

export const metadata: Metadata = {
  title: "Family — Template preview",
  description:
    "Family — Your favorite crypto wallet. Captured template preview in Laman.",
};

export default function FamilyPreviewPage() {
  return <FamilyPreviewClient />;
}
