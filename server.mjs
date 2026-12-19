import http from "node:http";
import { readFile, mkdir, appendFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { homedir } from "node:os";
import { readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
const types = {
  html: "text/html; charset=utf-8",
  js: "application/javascript",
  css: "text/css",
  webp: "image/webp",
  svg: "image/svg+xml",
  woff2: "font/woff2",
};
const files = Object.create(null);
for (const folder of ["", "assets/", "fonts/"]) {
  for (const name of readdirSync(
    new URL("./dist/" + folder, import.meta.url),
  )) {
    const type = types[name.split(".").pop()];
    if (type) files["/" + folder + name] = ["dist/" + folder + name, type];
  }
}
files["/"] = files["/index.html"];
const db = process.env.APEX_DATA_DIR || join(homedir(), ".apex-garage");
http
  .createServer(async (req, res) => {
    try {
      if (req.method === "POST" && req.url === "/api/bookings") {
        if (req.headers["content-type"] !== "application/json") {
          res.writeHead(415).end();
          return;
        }
        let chunks = [],
          size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 8192) {
            res.writeHead(413).end();
            return;
          }
          chunks.push(chunk);
        }
        let d;
        try {
          d = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          res.writeHead(400).end();
          return;
        }
        if (
          !d ||
          !["name", "car", "service", "phone"].every(
            (k) =>
              typeof d[k] === "string" && d[k].trim() && d[k].length <= 120,
          ) ||
          !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(d.phone)
        ) {
          res.writeHead(422).end();
          return;
        }
        let id = randomUUID();
        await mkdir(db, { recursive: true });
        await appendFile(
          join(db, "bookings.jsonl"),
          JSON.stringify({
            id,
            created: new Date(),
            name: d.name,
            phone: d.phone,
            car: d.car,
            service: d.service,
            estimate: String(d.estimate || "").slice(0, 1500),
          }) + "\n",
          { mode: 0o600 },
        );
        res
          .writeHead(201, { "Content-Type": "application/json" })
          .end(JSON.stringify({ id }));
        return;
      }
      const file = Object.hasOwn(files, req.url) && files[req.url];
      if (req.method !== "GET" || !file) {
        res.writeHead(404).end();
        return;
      }
      const body = await readFile(new URL(file[0], import.meta.url));
      const compress =
        /gzip/.test(req.headers["accept-encoding"] || "") &&
        !file[0].endsWith(".woff2");
      res
        .writeHead(200, {
          "Content-Type": file[1],
          Vary: "Accept-Encoding",
          ...(compress ? { "Content-Encoding": "gzip" } : {}),
        })
        .end(compress ? gzipSync(body) : body);
    } catch {
      res.writeHead(500).end();
    }
  })
  .listen(Number(process.env.PORT || 8320), "127.0.0.1", () =>
    console.log("APEX GARAGE · http://127.0.0.1:" + (process.env.PORT || 8320)),
  );
