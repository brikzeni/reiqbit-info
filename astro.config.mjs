import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://www.reiqbit.my.id",
  base: "/",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
