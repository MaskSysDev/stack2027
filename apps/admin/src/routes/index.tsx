import { Hero01 } from "@stack2027/ui/components/blocks/hero-01";
import { SectionFeatures01 } from "@stack2027/ui/components/blocks/section-features-01";
import { WebFooter01 } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import { WebHeader01 } from "@stack2027/ui/components/layouts/header/web-header-01";
import { WebShell01 } from "@stack2027/ui/components/layouts/shell/web-shell-01";
import { createFileRoute } from "@tanstack/react-router";
import {
  footer01Data,
  header01Data,
  hero01Data,
  sectionFeatures01Data,
} from "@/config/site";

export const Route = createFileRoute("/")({
  component: HomePage,
});

/** Home do AdminSys com os mesmos blocos do SiteSys e entrada para o painel. */
function HomePage() {
  return (
    <WebShell01
      footer={<WebFooter01 {...footer01Data} />}
      header={<WebHeader01 {...header01Data} />}
    >
      <Hero01 {...hero01Data} />
      <SectionFeatures01 {...sectionFeatures01Data} />
    </WebShell01>
  );
}
