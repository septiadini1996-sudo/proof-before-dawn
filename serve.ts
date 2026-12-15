// Local static server for playing the game in a browser.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(new URL(".", import.meta.url).pathname, "game");
const types: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  const full = normalize(join(root, path));
  if (!full.startsWith(root)) {
    response.writeHead(403).end("forbidden");
    return;
  }
  try {
    const body = await readFile(full);
    response
      .writeHead(200, { "content-type": types[extname(full)] || "text/plain" })
      .end(body);
  } catch {
    response.writeHead(404).end("not found");
  }
});

server.listen(8321, () => {
  console.log("PROOF BEFORE DAWN at http://localhost:8321/");
});
