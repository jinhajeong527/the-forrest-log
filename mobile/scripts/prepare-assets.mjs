import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

const source = new URL("../../public/pose-images/", import.meta.url);
const output = new URL("../public/pose-images/", import.meta.url);
const poses = JSON.parse(await readFile(new URL("../../scripts/forrest-poses.json", import.meta.url), "utf8"));
const images = new Map();
for (const file of await readdir(source)) {
  const match = /^(\d+)-.+\.webp$/.exec(file);
  if (!match) continue;
  const number = Number(match[1]);
  if (images.has(number)) throw new Error(`Multiple card images for pose ${number}`);
  images.set(number, file);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const catalog = await Promise.all(poses.map(async ({ name, sanskritName, categories }, index) => {
  const image = images.get(index + 1) ?? null;
  if (image) await copyFile(new URL(image, source), new URL(image, output));
  return { name, sanskritName, categories, image };
}));
await writeFile(new URL("../public/poses.json", import.meta.url), JSON.stringify(catalog));
const wasmDir = new URL("../public/assets/", import.meta.url);
await mkdir(wasmDir, { recursive: true });
await copyFile(new URL(import.meta.resolve("sql.js/dist/sql-wasm.wasm")), new URL("sql-wasm.wasm", wasmDir));
