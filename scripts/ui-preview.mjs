#!/usr/bin/env node
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildDemo, out } from "./build-demo.mjs";

await buildDemo();
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".woff2": "font/woff2" };
http.createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    const file = path.join(out, pathname === "/" ? "index.html" : pathname);
    const data = await readFile(file);
    response.writeHead(200, { "Content-Type": types[path.extname(file)] || "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    response.end(data);
  } catch { response.writeHead(404); response.end("Not found"); }
}).listen(4178, "127.0.0.1", () => console.log("Rotom Pocket demo · http://127.0.0.1:4178/"));
