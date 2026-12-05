const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs/promises");

const root = path.resolve(__dirname, "..");
const template = path.join(root, "docs/design-references/card-template-hand-drawn.png");
const outputDir = path.join(root, "output/pose-character-sample");

function escapeXml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character]);
}

function renderLabel(text, { width, height, y, maxSize, maxColumns, bold = false, alignLastLine = false }) {
  const words = text.split(/\s+/);
  let lines = [text];
  if (text.length > maxColumns && words.length > 1) {
    const splits = words.slice(1).map((_, index) => [
      words.slice(0, index + 1).join(" "),
      words.slice(index + 1).join(" "),
    ]);
    lines = splits.reduce((best, split) =>
      Math.max(...split.map((line) => line.length)) < Math.max(...best.map((line) => line.length))
        ? split : best
    );
  }

  const longest = Math.max(1, ...lines.map((line) => line.length));
  const size = Math.min(maxSize, width * 0.63 / (longest * 0.66));
  const anchor = alignLastLine ? lines.length - 1 : (lines.length - 1) / 2;
  return lines.map((line, index) => {
    const baseline = height * y + (index - anchor) * size * 1.10;
    return `<text x="${width / 2}" y="${baseline}" font-size="${size}" font-weight="${bold ? "bold" : "normal"}">${escapeXml(line)}</text>`;
  }).join("");
}

async function main() {
  const [figurePath, numberArg] = process.argv.slice(2);
  const number = Number(numberArg);
  if (!figurePath || !Number.isInteger(number) || number < 1) {
    throw new Error("Usage: node scripts/compose-hand-drawn-pose-card.cjs <figure.png> <pose number>");
  }

  const poses = JSON.parse(await fs.readFile(path.join(__dirname, "forrest-poses.json"), "utf8"));
  const pose = poses[number - 1];
  if (!pose) throw new Error(`Unknown pose number: ${number}`);

  const { width, height } = await sharp(template).metadata();
  const figure = await sharp(figurePath)
    .trim()
    .resize(Math.round(width * 0.60), Math.round(height * 0.48), { fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });

  const centerX = width * 0.5;
  const centerY = height * 0.54;
  const sanskrit = pose.sanskritName ?? "";
  const english = pose.name.toUpperCase();
  const labels = Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <g fill="#58351e" text-anchor="middle" dominant-baseline="central" font-family="Trebuchet MS, sans-serif">
      <text x="${centerX}" y="${height * 0.098}" font-size="${width * (number >= 100 ? 0.031 : 0.039)}">${number}</text>
      ${renderLabel(sanskrit, { width, height, y: 0.169, maxSize: width * 0.044, maxColumns: 28 })}
      ${renderLabel(english, { width, height, y: 0.839, maxSize: width * 0.032, maxColumns: 31, bold: true, alignLastLine: true })}
    </g>
  </svg>`);
  const slug = pose.name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();

  await fs.mkdir(outputDir, { recursive: true });
  const output = path.join(outputDir, `${number}-${slug}-hand-drawn.webp`);
  await sharp(template)
    .composite([
      {
        input: figure.data,
        left: Math.round(centerX - figure.info.width / 2),
        top: Math.round(centerY - figure.info.height / 2),
      },
      { input: labels, left: 0, top: 0 },
    ])
    .webp({ quality: 92 })
    .toFile(output);
  console.log(output);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
