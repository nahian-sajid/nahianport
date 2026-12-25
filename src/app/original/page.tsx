import Landing from "@/components/landing/Landing";

// Only for comparing: the template with its own background video. Delete before going live.
export const metadata = { robots: { index: false } };

export default function Original() {
  return <Landing video />;
}
