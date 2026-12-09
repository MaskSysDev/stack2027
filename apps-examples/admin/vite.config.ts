/** biome-ignore-all lint/correctness/noUndeclaredDependencies: Dependency vite-plus isn't specified in apps/admin/package.json. */
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  server: {
    port: 3002,
  },
  resolve: {
    tsconfigPaths: true,
  },
  // O plugin do Varlock será adicionado aqui quando o app passar a exigir .env.schema
  plugins: [tailwindcss(), tanstackStart(), viteReact()],
});
