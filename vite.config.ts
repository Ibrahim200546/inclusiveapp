import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { createReadStream, statSync } from "node:fs";

function liveExercisePreview() {
  return {
    name: "live-exercise-preview",
    configureServer(server: import("vite").ViteDevServer) {
      const folder = path.join(server.config.publicDir, "original");
      server.watcher.on("change", (file) => {
        if (path.resolve(file).startsWith(folder + path.sep)) {
          server.ws.send({ type: "full-reload", path: "/index.html" });
        }
      });
    },
  };
}

function localVoiceBinaryPlugin() {
  return {
    name: "local-voice-binaries",
    configureServer(server: import("vite").ViteDevServer) {
      const publicRoot = path.resolve(server.config.root, server.config.publicDir);
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        let pathname: string;
        try { pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname); }
        catch { res.statusCode = 400; res.end(); return; }
        if (!/^\/original\/(?:models\/|vendor\/phoneme\/)/.test(pathname)
          || !/\.(?:wasm|onnx)$/i.test(pathname)) return next();
        const file = path.resolve(publicRoot, `.${pathname}`);
        const relative = path.relative(publicRoot, file);
        if (relative.startsWith("..") || path.isAbsolute(relative)) { res.statusCode = 403; res.end(); return; }
        try {
          const info = statSync(file);
          if (!info.isFile()) throw new Error("Not a file");
          res.setHeader("Content-Type", pathname.endsWith(".wasm") ? "application/wasm" : "application/octet-stream");
          res.setHeader("Content-Length", info.size);
          res.setHeader("Cache-Control", "no-cache");
          if (req.method === "HEAD") { res.end(); return; }
          const stream = createReadStream(file);
          stream.on("error", () => res.destroy());
          res.on("close", () => stream.destroy());
          stream.pipe(res);
        } catch { res.statusCode = 404; res.end(); }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      watch: {
        ignored: ["**/android/**", "**/ios/**", "**/release*/**", "**/docs/experiments/**", "**/test-results*/**", "**/playwright-report/**", "**/docs/trello-verification/**"],
      },
    },
    plugins: [liveExercisePreview(), react(), localVoiceBinaryPlugin()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        input: path.resolve(__dirname, "index.html"),
        output: {
          manualChunks(id) {
            if (id.includes('/features/practice/data/curriculum.json')) return 'curriculum-content';
            if (id.includes('/features/practice/data/') && /(?:voice-map|voiceover-map|audioPreload)/.test(id)) return 'practice-audio-data';
            if (!id.includes("node_modules")) {
              return undefined;
            }

            return "vendor";
          },
        },
      },
    },
  };
});
