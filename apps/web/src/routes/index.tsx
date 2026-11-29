import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="space-y-2">
        <h1 className="font-bold text-3xl tracking-tight">stack2027</h1>
        <p className="text-muted-foreground text-sm">
          Clean starter workspace ready for incremental modules.
        </p>
      </div>
      <ThemeToggle />
    </main>
  );
}
