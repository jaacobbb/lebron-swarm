import { loadMetrics, loadResponses } from "@/lib/experiment/data";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { ReactionsClient } from "@/components/reactions/ReactionsClient";

export const metadata = {
  title: "Reactions — LEGACY//SHIFT",
  description: "Dashboard of 100 simulated reactions to LeBron joining the 76ers.",
};

export default function ReactionsPage() {
  const metrics = loadMetrics();
  const responses = loadResponses();
  return (
    <>
      <Navigation />
      <main className="flex-1 pt-14">
        <ReactionsClient metrics={metrics} responses={responses} />
      </main>
      <Footer />
    </>
  );
}
