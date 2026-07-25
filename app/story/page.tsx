import { Suspense } from "react";
import { loadMetrics, loadResponses } from "@/lib/experiment/data";
import { StoryClient } from "@/components/story/StoryClient";

export const metadata = {
  title: "Story Mode — LEGACY//SHIFT",
  description: "Video-ready story mode for the LEGACY//SHIFT experiment.",
};

export default function StoryPage() {
  const metrics = loadMetrics();
  const responses = loadResponses();

  return (
    <Suspense fallback={<div className="h-screen bg-[--bg] flex items-center justify-center"><p className="text-[--text-muted] font-mono">Loading story...</p></div>}>
      <StoryClient metrics={metrics} responses={responses} />
    </Suspense>
  );
}
