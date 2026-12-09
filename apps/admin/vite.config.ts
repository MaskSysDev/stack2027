/** biome-ignore-all lint/correctness/noUndeclaredDependencies: Dependency vite-plus isn't specified in apps/admin/package.json. */
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { varlockVitePlugin } from "@varlock/vite-integration";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig(({ command }) => {
  if (command === "build") {
    process.env.NODE_ENV = "production";
  }

  return {
    server: {
      port: 3002,
    },
    resolve: {
      tsconfigPaths: true,
    },
    plugins: [
      varlockVitePlugin({ ssrInjectMode: "auto-load" }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
    ],
  };
});
