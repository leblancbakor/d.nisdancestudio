"use client";

import { useScrollMotion } from "@/components/motion/Motion";

// Re-mounts on every navigation: scroll animations are set up per page,
// after that page has hydrated.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  useScrollMotion();
  return children;
}
