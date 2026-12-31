import { SceneGraph } from "@open-pencil/scene-graph";
import { createSVGNodes } from "@open-pencil/core/io/formats/svg";
import { exportFigFile, parseFigFile } from "@open-pencil/core/io/formats/fig";
import fs from "node:fs";
import { createHash } from "node:crypto";
const g = new SceneGraph(),
  page = g.getPages()[0],
  files = fs
    .readdirSync(".layers")
    .filter((f) => f.endsWith(".json"))
    .sort((a, b) => Number(/04[a-z]/.test(a)) - Number(/04[a-z]/.test(b)));
function color(css) {
  const [r, g, b, a = 1] = (css.match(/[.\d]+/g) || []).map(Number);
  if (css.startsWith("color(srgb")) return { r, g, b, a };
  return { r: r / 255, g: g / 255, b: b / 255, a };
}
function paint(css) {
  if (!css || css === "transparent") return [];
  const c = color(css);
  return c.a
    ? [{ type: "SOLID", color: { ...c, a: 1 }, opacity: c.a, visible: true }]
    : [];
}
function image(asset) {
  const data = fs.readFileSync(".layers/" + asset),
    imageHash = createHash("sha1").update(data).digest("hex");
  g.images.set(imageHash, new Uint8Array(data));
  return [
    {
      type: "IMAGE",
      imageHash,
      imageScaleMode: "FILL",
      opacity: 1,
      visible: true,
      color: { r: 1, g: 1, b: 1, a: 1 },
    },
  ];
}
const px = (value) => ({ value, unit: "PIXELS" });
const shadow = (a, y, radius) => ({
  type: "DROP_SHADOW",
  color: { r: 0.09, g: 0.075, b: 0.045, a },
  offset: { x: y / 3, y },
  radius,
  spread: 0,
  visible: true,
});
const first = (n) => n.text || n.children?.map(first).find(Boolean);
let iconCount = 0;
function draw(n, parent, ox, oy) {
  const { width: w, height: h, cls, tag } = n,
    x = n.x - ox,
    y = n.y - oy;
  if (n.text) {
    const cn = /[一-龥]/.test(n.text),
      ar = /[ء-ي]/.test(n.text),
      multi = h > n.lh * 1.45;
    const fontFamily = cn
      ? "Noto Serif SC"
      : ar
        ? "Noto Sans Arabic"
        : n.family.startsWith("News")
          ? "Newsreader"
          : "Inter";
    const pad = multi ? 0 : 2;
    g.createNode("TEXT", parent, {
      name: n.text.slice(0, 48),
      text: n.text,
      x: x - (n.align === "CENTER" ? pad : n.align === "RIGHT" ? 2 * pad : 0),
      y,
      width: w + 2 * pad,
      height: Math.max(1, Math.round(h / n.lh)) * n.lh,
      fontFamily,
      fontWeight: n.weight,
      fontSize: n.size,
      italic: n.italic,
      lineHeight: px(n.lh),
      letterSpacing: px(n.spacing),
      textAlignHorizontal: n.align,
      textAutoResize: multi ? "HEIGHT" : "WIDTH_AND_HEIGHT",
      fills: paint(n.color),
    });
    return;
  }
  if (n.svg) {
    const svg = n.svg
      .replace(/xmlns="[^"]+" /, "")
      .replace('stroke-width="2"', 'stroke-width="1.65"');
    const icon = createSVGNodes(g, parent, svg, {
      x,
      y,
      name: cls.replace("lucide lucide-", ""),
      transparentFrame: true,
      fit: { width: w, height: h },
    });
    if (!icon) throw Error(cls);
    iconCount++;
    return;
  }
  const cover = cls === "cover",
    name = cover
      ? "Cover artwork"
      : tag === "button"
        ? "Button / " + (first(n) || n.label).slice(0, 36)
        : tag === "main"
          ? n.name
          : n.label;
  let fills = n.asset ? image(n.asset) : paint(n.bg);
  if (n.primaryFill === "light") fills = paint("rgb(253,243,216)");
  if (n.primaryFill === "dark") fills = paint("rgb(23,76,62)");
  const node = g.createNode(cover ? "RECTANGLE" : "FRAME", parent, {
    name,
    x,
    y,
    width: w,
    height: h,
    clipsContent: !!n.clip || tag === "main",
    cornerRadius: n.radius,
    fills,
    effects: cover
      ? [shadow(0.26, 3, 3), shadow(0.24, 8, 12)]
      : cls === "feature"
        ? [shadow(0.19, 7, 15)]
        : cls === "veil"
          ? [{ ...shadow(0, 0, 4), type: "BACKGROUND_BLUR" }]
          : [],
  });
  if (cover) return;
  const rect = (
    name,
    x,
    y,
    width,
    height,
    css,
    cornerRadius = 0,
    type = "RECTANGLE",
  ) =>
    g.createNode(type, node.id, {
      name,
      x,
      y,
      width,
      height,
      cornerRadius,
      fills: paint(css),
    });
  n.edges?.forEach(([d, c], j) => {
    if (d && paint(c).length)
      rect(
        "Rule",
        j === 1 ? w - d : 0,
        j === 2 ? h - d : 0,
        j % 2 ? d : w,
        j % 2 ? h : d,
        c,
      );
  });
  if (n.ratio !== undefined) {
    const track = tag === "progress",
      offset = track ? 0 : 7,
      length = w - offset * 2,
      fill = track ? "rgb(255,216,147)" : "rgb(26,82,66)";
    rect(
      "Track",
      offset,
      h / 2 - 2,
      length,
      4,
      track ? "rgb(103,131,118)" : "rgb(192,199,193)",
      2,
    );
    if (n.ratio) rect("Value", offset, h / 2 - 2, length * n.ratio, 4, fill, 2);
    if (!track)
      rect("Thumb", length * n.ratio, h / 2 - 7, 14, 14, fill, 0, "ELLIPSE");
  }
  if (tag === "summary") rect("Disclosure", 0, h / 2 - 2, 4, 4, n.color, 2);
  for (const c of n.children) draw(c, node.id, n.x, n.y);
}
files.forEach((file, i) => {
  const n = JSON.parse(fs.readFileSync(".layers/" + file));
  if (n.width !== 393 || n.height !== 852) throw Error(file);
  n.name = file.slice(0, -5);
  draw(n, page.id, -(i % 5) * 445, -Math.floor(i / 5) * 930);
});
const bytes = await exportFigFile(g),
  check = await parseFigFile(bytes);
let counts = {};
function audit(graph, id) {
  const n = graph.getNode(id);
  counts[n.type] = (counts[n.type] || 0) + 1;
  if (n.type === "TEXT" && !n.text) throw Error(n.name);
  for (const p of n.fills || [])
    if (p.type === "IMAGE" && !graph.images.has(p.imageHash))
      throw Error("Image missing");
  n.childIds?.forEach((child) => audit(graph, child));
}
const roots = check.getPages()[0].childIds;
for (const id of roots) audit(check, id);
console.log(counts, roots.length, iconCount, bytes.length);
if (roots.length !== 12 || counts.TEXT < 100 || !counts.VECTOR)
  throw Error("Incomplete export");
fs.writeFileSync("Folio.fig", bytes);
