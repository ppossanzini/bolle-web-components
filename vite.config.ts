import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: { bolle: "src/index.ts", colors: "src/colors.ts" },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
  },
});
