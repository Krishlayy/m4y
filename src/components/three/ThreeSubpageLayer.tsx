"use client";

import dynamic from "next/dynamic";

const ThreeSubpageBackdrop = dynamic(() => import("./ThreeSubpageBackdrop"), {
  ssr: false,
});

export default function ThreeSubpageLayer() {
  return <ThreeSubpageBackdrop />;
}
