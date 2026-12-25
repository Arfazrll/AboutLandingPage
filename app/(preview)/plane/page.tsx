import type { Metadata } from "next";
import { PlanePreviewClient } from "@/components/PlanePreviewClient";

export const metadata: Metadata = {
  title: "Plane — Template preview",
  description:
    "Plane — Project management workspace. 15 captured sections preview in Laman.",
};

export default function PlanePreviewPage() {
  return <PlanePreviewClient />;
}
