import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Root-absolute /art paths must follow the GitHub Pages base. */
function prefixPublicArt(): Plugin {
  return {
    name: "prefix-public-art",
    enforce: "pre",
    transform(code, id) {
      if (!/\.[cm]?[jt]sx?$/.test(id)) return null;
      if (!code.includes("/art/")) return null;
      const next = code
        .replace(
          /(\w+)=(['"])\/art\/([^'"]+)\2/g,
          '$1={import.meta.env.BASE_URL + "art/$3"}',
        )
        .replace(
          /(['"])\/art\/([^'"]+)\1/g,
          '(import.meta.env.BASE_URL + "art/$2")',
        );
      return next === code ? null : { code: next, map: null };
    },
  };
}

/** Static build for https://jsttools.github.io/Jonah/ — no server. */
export default defineConfig({
  base: "/Jonah/",
  plugins: [prefixPublicArt(), react(), tailwindcss()],
  resolve: { tsconfigPaths: true },
  build: {
    outDir: "dist-pages",
    emptyOutDir: true,
    rollupOptions: {
      input: { index: "index.pages.html" },
    },
  },
});
