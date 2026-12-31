import { SceneGraph } from "@open-pencil/scene-graph";
import { exportFigFile, parseFigFile } from "@open-pencil/core/io/formats/fig";
import fs from "node:fs";
import { createHash } from "node:crypto";
const g = new SceneGraph(),
  page = g.getPages()[0];
let files = fs
  .readdirSync(".")
  .filter((f) => /^0.*png$/.test(f))
  .sort((a, b) => Number(/04[a-z]/.test(a)) - Number(/04[a-z]/.test(b)));
files.forEach((file, i) => {
  let bytes = fs.readFileSync(file),
    imageHash = createHash("sha1").update(bytes).digest("hex");
  g.images.set(imageHash, new Uint8Array(bytes));
  const frame = g.createNode("FRAME", page.id, {
    name: file.slice(0, -4),
    x: (i % 5) * 445,
    y: Math.floor(i / 5) * 930,
    width: 393,
    height: 852,
    clipsContent: true,
  });
  g.createNode("RECTANGLE", frame.id, {
    name: "Folio • " + file.slice(0, -4),
    width: 393,
    height: 852,
    fills: [
      {
        type: "IMAGE",
        imageHash,
        imageScaleMode: "FILL",
        opacity: 1,
        visible: true,
        color: { r: 1, g: 1, b: 1, a: 1 },
      },
    ],
  });
});
let buf = await exportFigFile(g);
fs.writeFileSync("Folio.fig", buf);
let check = await parseFigFile(buf);
console.log(
  buf.length,
  check.images.size,
  check.getPages()[0].childIds?.length,
);
for (const id of check.getPages()[0].childIds) {
  const frame = check.getNode(id);
  if (!check.images.has(check.getNode(frame.childIds[0]).fills[0].imageHash))
    throw Error(frame.name);
}
