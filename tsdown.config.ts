import { defineConfig } from "tsdown";
import fs from "fs/promises";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  outDir: "lib",
  // target: "es2022",
  platform: "node",
  onSuccess: async () => {
    await fs.mkdir("./lib/html-template", { recursive: true });
    await fs.link(
      "./src/html-template/index.html",
      "./lib/html-template/index.html",
    );
  },
});
