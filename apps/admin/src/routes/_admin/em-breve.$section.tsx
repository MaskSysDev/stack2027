import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import type { AppSidebar01NavItem } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import { createFileRoute } from "@tanstack/react-router";
import { appShell01Data } from "@/config/site";

export const Route = createFileRoute("/_admin/em-breve/$section")({
  component: ExampleSectionPage,
});

/** Procura o rótulo do item da sidebar que aponta para a rota atual. */
const findItemLabel = (
  items: readonly AppSidebar01NavItem[],
  href: string
): string | undefined => {
  for (const item of items) {
    if (item.href === href) {
      return item.label;
    }

    if (item.children) {
      const childLabel = findItemLabel(item.children, href);
      if (childLabel) {
        return childLabel;
      }
    }
  }
};

/** Página compartilhada pelas seções de exemplo da navegação da sidebar. */
function ExampleSectionPage() {
  const { section } = Route.useParams();
  const href = `/em-breve/${section}`;
  const label =
    appShell01Data.navGroups
      .map((group) => findItemLabel(group.items, href))
      .find((value) => value !== undefined) ?? "Conteúdo em breve";

  return (
    <PagePlaceholder
      description="Seção de exemplo usada para demonstrar os menus e submenus da sidebar. O conteúdo real entra em uma próxima fase."
      title={label}
    />
  );
}
