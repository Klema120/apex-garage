import React from "react";
import { renderToString } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { Page } from "./src/Page";

const path = "dist/index.html";
const page = readFileSync(path, "utf8")
  .replace('<script type="module"', '<script type="module" fetchpriority="low"')
  .replace(
    '<div id="root"></div>',
    () => '<div id="root">' + renderToString(<Page />) + "</div>",
  );
// The first paint uses the Latin wordmark and Cyrillic navigation.
const earlyFonts = ["montserrat-latin", "manrope-cyrillic"]
  .map(
    (family) =>
      '<link rel="preload" href="./fonts/' +
      family +
      '-wght-normal.woff2" as="font" type="font/woff2" crossorigin>',
  )
  .join("");
writeFileSync(path, page.replace("</head>", earlyFonts + "</head>"));
function inline(path: string, mime: string) {
  return (
    "data:" +
    mime +
    ";base64," +
    readFileSync("dist/" + path).toString("base64")
  );
}
const standalone = page
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, url) => {
    const css = readFileSync("dist/" + url, "utf8").replace(
      /url\(\.?\.\/fonts\/([\w.-]+\.woff2)\)/g,
      (_, font) => "url(" + inline("fonts/" + font, "font/woff2") + ")",
    );
    return "<style>" + css + "</style>";
  })
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, url) =>
      '<script type="module">' +
      readFileSync("dist/" + url, "utf8").replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(/[a-z][a-z-]+\.webp/g, (name) => inline(name, "image/webp"));
writeFileSync("dist/offline.html", standalone);
