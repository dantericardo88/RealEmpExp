import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    // Vitest 4.1.2 has a parallel-worker bug where vi.mock() state collides
    // across files, surfacing as "Cannot read properties of undefined
    // (reading 'config')" at describe(). Files pass when run individually.
    // Serializing files is the safe workaround until the upstream bug is
    // fixed. The suite is small, so the perf cost is negligible.
    fileParallelism: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
