"use client";

import dynamic from "next/dynamic";
import ThreeHudBar from "./ThreeHudBar";

const ThreeWorldCanvas = dynamic(() => import("./ThreeWorldCanvas"), {
  ssr: false,
});

export default function ThreeWorldClientLayer() {
  return (
    <>
      <ThreeWorldCanvas />
      <ThreeHudBar />
    </>
  );
}
