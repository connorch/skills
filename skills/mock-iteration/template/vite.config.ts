// Builds this mock session into one self-contained dist/index.html, using the
// app's own Vite, React, and Tailwind. Run it from the app package:
//   pnpm exec vite build --config .context/mocks/<session>/vite.config.ts
// (vp in place of vite when the app's build script uses vp). Needs Vite 8 or
// later, whose Rolldown bundler keeps lazy imports in the one script.
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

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

// The slice of Vite's output bundle this plugin reads, typed here so the config
// needs no import from a particular Vite package.
type Bundle = Record<
  string,
  { type: "chunk"; code: string } | { type: "asset"; source: string | Uint8Array }
>;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Moves the built script and stylesheet into index.html, so the page is one file.
function inlineIntoHtml() {
  return {
    name: "inline-into-html",
    // After every other plugin's generateBundle, so Vite has already filled in
    // its placeholders (such as __VITE_PRELOAD__) when the code is inlined.
    generateBundle: {
      order: "post" as const,
      handler(_: unknown, bundle: Bundle) {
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
    },
  };
}
