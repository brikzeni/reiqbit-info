import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://reiqbit.info",
  base: "/",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
