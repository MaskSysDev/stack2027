import { SiteHome } from "@stack2027/ui/components/blocks/site-home";
import { WebShell } from "@stack2027/ui/components/layouts/web-shell";
import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";
import { siteHome } from "@/data/site";

export const Route = createFileRoute("/")({
  component: HomePage,
});

/** Home do AdminSys — idêntica à do SiteSys, com entrada para o painel. */
function HomePage() {
  return (
    <WebShell
      footerProps={{ siteName: siteConfig.appName }}
      navbarProps={{
        navLinks: siteConfig.navLinks,
        siteName: siteConfig.appName,
      }}
    >
      <SiteHome {...siteHome} />
    </WebShell>
  );
}
