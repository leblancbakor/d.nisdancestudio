"use client";
import { useEffect } from "react";
export function HeroBlendPicker() {
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("hero");
    if (v) document.documentElement.dataset.heroBlend = v;
  }, []);
  return null;
}
