"use client";

import { useRef } from "react";
import { useScrollMotion } from "@/components/motion/Motion";

// Re-mounts on every navigation. Scroll animations are scoped to this page's
// wrapper, so pages Next keeps alive in the background are never touched.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  return <div ref={ref}>{children}</div>;
}
