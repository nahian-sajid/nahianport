"use client";

import dynamic from "next/dynamic";

const demos = {
  call: dynamic(() => import("./Call")),
  device: dynamic(() => import("./Device")),
  lab: dynamic(() => import("./Lab")),
  bottling: dynamic(() => import("./Bottling")),
  monitor: dynamic(() => import("./Monitor")),
};
export type DemoName = keyof typeof demos;

export default function Demo({ name }: { name: DemoName }) {
  const D = demos[name];
  return <D />;
}
