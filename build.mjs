import fs from "node:fs";
import { build } from "esbuild";
let js = (
  await build({
    entryPoints: ["app.jsx"],
    bundle: true,
    minify: true,
    write: false,
  })
).outputFiles[0].text;
let css =
  [
    "newsreader-400-normal",
    "newsreader-500-normal",
    "newsreader-400-italic",
    "inter-400-normal",
    "inter-600-normal",
  ]
    .map((entry) => {
      const [f, weight, style] = entry.split("-");
      return (
        "@font-face{font-family:" +
        (f === "inter" ? "Inter" : "News") +
        ";font-weight:" +
        weight +
        ";font-style:" +
        style +
        ";src:url(data:font/woff2;base64," +
        fs.readFileSync(
          "node_modules/@fontsource/" +
            f +
            "/files/" +
            f +
            "-latin-" +
            weight +
            "-" +
            style +
            ".woff2",
          "base64",
        ) +
        ")}"
      );
    })
    .join("") + fs.readFileSync("style.css");
fs.writeFileSync(
  "Folio.html",
  '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Folio</title><style>' +
    css +
    "</style><div id=app></div><script>" +
    js +
    "</script></html>",
);
