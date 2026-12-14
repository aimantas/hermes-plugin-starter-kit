// Build only the listed files. Use Node 20+ from the repository root.
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { files, project, archive } from "./web/project.mjs";

const source = Object.fromEntries(
  await Promise.all(
    files.map(async (file) => [file, await readFile(file, "utf8")]),
  ),
);
const assets = [
  "index.html",
  "style.css",
  "app.mjs",
  "project.mjs",
  "icon.svg",
  "robots.txt",
  "sitemap.xml",
  "_headers",
  "404.html",
  "fonts/Literata-display-latin.woff2",
  "fonts/Manrope-latin.woff2",
  "fonts/literata-OFL.txt",
  "fonts/manrope-OFL.txt",
];
await mkdir("dist/fonts", { recursive: true });
for (const name of assets) await copyFile(`web/${name}`, `dist/${name}`);
await writeFile("dist/sample.json", JSON.stringify(source));
const sample = archive("word-counter", project(source, "word-counter", "both"));
await writeFile(
  "dist/word-counter.zip",
  new Uint8Array(await sample.arrayBuffer()),
);
