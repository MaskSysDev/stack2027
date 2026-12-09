import { Hero01 } from "@stack2027/ui/components/blocks/hero-01";
import { SectionFeatures01 } from "@stack2027/ui/components/blocks/section-features-01";
import { createFileRoute } from "@tanstack/react-router";
import { hero01Data, sectionFeatures01Data } from "@/config/site";

export const Route = createFileRoute("/_home/")({
  component: HomePage,
});

/** Home composta por blocos independentes, todos alimentados por props. */
function HomePage() {
  return (
    <>
      <Hero01 {...hero01Data} />
      <SectionFeatures01 {...sectionFeatures01Data} />
    </>
  );
}
