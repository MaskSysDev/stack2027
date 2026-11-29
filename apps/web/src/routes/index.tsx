import { Button } from "@stack2027/ui/components/ui/button"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex flex-col items-center gap-2 p-24">
      <h1 className="font-bold text-3xl">Web</h1>
      <Button>Button UI Library</Button>
    </div>
  )
}
