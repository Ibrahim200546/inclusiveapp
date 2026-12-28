// Serves the built static site from dist/ (Docker and production-mode e2e). There is no API.
import { createReadStream, existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = resolve(rootDir, "dist");
const port = Number(process.env.PORT || 8080);

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".mp3", "audio/mpeg"],
  [".mp4", "video/mp4"],
  [".ogg", "audio/ogg"],
  [".png", "image/png"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".wav", "audio/wav"],
  [".webm", "video/webm"],
  [".webp", "image/webp"],
]);

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function getStaticPath(pathname) {
  const decodedPath = decodeURIComponent(pathname);
  const normalizedPath = normalize(decodedPath).replace(/^(\.\.[/\\])+/, "");
  const safePath = normalizedPath === "/" ? "/index.html" : normalizedPath;
  const filePath = resolve(join(distDir, safePath));

  if (!filePath.startsWith(distDir)) {
    return null;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    return resolve(filePath, "index.html");
  }

  if (existsSync(filePath)) {
    return filePath;
  }

  if (!extname(filePath)) {
    return resolve(distDir, "index.html");
  }

  return null;
}

async function serveStatic(req, res, pathname) {
  if (pathname === "/healthz") {
    sendJson(res, 200, { ok: true });
    return;
  }

  const filePath = getStaticPath(pathname);
  if (!filePath || !existsSync(filePath)) {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  const ext = extname(filePath).toLowerCase();
  const stat = statSync(filePath);
  const isHashedAsset = pathname.startsWith("/assets/");
  res.writeHead(200, {
    "Content-Type": mimeTypes.get(ext) || "application/octet-stream",
    "Content-Length": stat.size,
    "Cache-Control": isHashedAsset
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  });
  createReadStream(filePath).pipe(res);
}

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";

  try {
    await serveStatic(req, res, pathname);
  } catch (error) {
    console.error("Static handler failed:", error);
    sendJson(res, 500, { error: "Static handler failed" });
  }
}).listen(port, "0.0.0.0", async () => {
  const indexExists = await readFile(resolve(distDir, "index.html"), "utf8")
    .then(() => true)
    .catch(() => false);
  console.log(`inclusiveapp server listening on :${port}; dist=${indexExists ? "ready" : "missing"}`);
});
