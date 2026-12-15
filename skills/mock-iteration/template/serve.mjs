// Serves dist/index.html under the same sandbox vaut publishes it in (an opaque
// origin, where browser storage throws), so a local check matches the real page.
//   node .context/mocks/<session>/serve.mjs
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const page = new URL("dist/index.html", import.meta.url);
const sandbox =
  "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-forms";

// Anything but the page 404s, so a missing asset shows up in the console as it would on vaut.
const server = createServer((req, res) => {
  if (req.url !== "/") return res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/html", "content-security-policy": sandbox });
  res.end(readFileSync(page));
});
server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address === "object") console.log(`http://127.0.0.1:${address.port}/`);
});
