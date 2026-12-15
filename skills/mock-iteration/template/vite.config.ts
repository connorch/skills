// Builds this mock session into one self-contained dist/index.html, using the
// app's own Vite, React, and Tailwind. Run it from the app package:
//   node_modules/.bin/vite build --config .context/mocks/<session>/vite.config.ts
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default {
  root: here("."),
  base: "./",
  logLevel: "warn",
  plugins: [react(), tailwindcss(), inlineIntoHtml()],
  // Mirror the app's resolve.alias, so mocks import components the way the app does.
  resolve: { alias: { "~": here("../../../src") } },
  build: {
    outDir: here("dist"),
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
};

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Moves the built script and stylesheet into index.html, so the page is one file.
function inlineIntoHtml(): Plugin {
  return {
    name: "inline-into-html",
    enforce: "post",
    generateBundle(_, bundle) {
      const html = bundle["index.html"];
      if (html?.type !== "asset") return;
      let page = String(html.source);
      for (const [name, file] of Object.entries(bundle)) {
        const ref = escapeRegExp(name);
        if (file.type === "chunk") {
          const code = file.code.replaceAll("</script", "<\\/script");
          page = page.replace(
            new RegExp(`<script[^>]*src="[^"]*${ref}"[^>]*></script>`),
            () => `<script type="module">${code}</script>`,
          );
        } else if (name.endsWith(".css")) {
          page = page.replace(
            new RegExp(`<link[^>]*href="[^"]*${ref}"[^>]*>`),
            () => `<style>${String(file.source)}</style>`,
          );
        } else continue;
        delete bundle[name];
      }
      html.source = page;
    },
  };
}
