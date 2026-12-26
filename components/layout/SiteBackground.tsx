"use client";
import { useEffect, useRef } from "react";
import { woodgrain } from "@/lib/woodgrain";

// The animated background behind every page. A section shows it unless it sets its own background.
export default function SiteBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => woodgrain(canvas.current!), []);
  return <div className="site-bg" aria-hidden="true"><canvas ref={canvas} /></div>;
}
