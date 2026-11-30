import { SiteHome } from "@stack2027/ui/components/blocks/site-home";
import { createFileRoute } from "@tanstack/react-router";
import { siteHome } from "@/data/site";

export const Route = createFileRoute("/")({
  component: HomePage,
});

/** Home do SiteSys — conteúdo fornecido por props, sem integração de dados. */
function HomePage() {
  return <SiteHome {...siteHome} />;
}
