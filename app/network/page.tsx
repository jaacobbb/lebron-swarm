import { loadGraph, loadResponses } from "@/lib/experiment/data";
import { NetworkClient } from "@/components/network/NetworkClient";

export const metadata = {
  title: "Network — LEGACY//SHIFT",
  description: "Interactive personality network of 100 simulated basketball minds.",
};

export default function NetworkPage() {
  const graph = loadGraph();
  const responses = loadResponses();

  return <NetworkClient graph={graph} responses={responses} />;
}
