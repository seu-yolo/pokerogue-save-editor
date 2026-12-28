#!/usr/bin/env node
import http from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { buildDemo, out } from "./build-demo.mjs";

await buildDemo();
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".vtt": "text/vtt; charset=utf-8", ".woff2": "font/woff2" };
http.createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    const file = path.join(out, pathname === "/" ? "index.html" : pathname);
    const { size } = await stat(file);
    const headers = { "Content-Type": types[path.extname(file)] || "text/plain; charset=utf-8",
      "Cache-Control": "no-store", "Content-Length": size, "Accept-Ranges": "bytes" };
    // Chrome seeks to a chapter by requesting a byte range from the video.
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || "");
    let options;
    if (range) {
      const start = Number(range[1]);
      const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end) {
        response.writeHead(416, { "Content-Range": "bytes */" + size }).end();
        return;
      }
      options = { start, end };
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
      headers["Content-Length"] = end - start + 1;
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === "HEAD") response.end();
    else await pipeline(createReadStream(file, options), response);
  } catch {
    if (!response.headersSent) response.writeHead(404).end("Not found");
    else response.destroy();
  }
}).listen(4178, "127.0.0.1", () => console.log("Rotom Pocket demo · http://127.0.0.1:4178/"));
