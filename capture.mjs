import fs from "node:fs";
const cache = new Map();
export async function capture(p, name) {
  await p.evaluate(() => document.fonts.ready);
  const tree = await p.evaluate(() => {
    const rect = (r) => ({ x: r.x, y: r.y, width: r.width, height: r.height });
    const num = (x) => parseFloat(x) || 0;
    function walk(el) {
      const b = rect(el.getBoundingClientRect()),
        s = getComputedStyle(el);
      if (
        !b.width ||
        !b.height ||
        b.y >= 852 ||
        b.y + b.height <= 0 ||
        s.display === "none"
      )
        return;
      const tag = el.localName,
        cls = el.getAttribute("class") || "",
        label = el.getAttribute("aria-label") || cls || tag;
      const n = {
        ...b,
        tag,
        cls,
        label,
        children: [],
        color: s.color,
        bg: s.backgroundColor,
        primaryFill: el.matches(".feature .primary")
          ? "light"
          : el.matches(".primary") && !el.closest(".reader")
            ? "dark"
            : null,
        radius: num(s.borderTopLeftRadius),
        clip: s.overflowY !== "visible",
        edges: ["Top", "Right", "Bottom", "Left"].map((d) => [
          num(s["border" + d + "Width"]),
          s["border" + d + "Color"],
        ]),
      };
      if (tag === "svg" && cls !== "cover") {
        n.svg = el.outerHTML
          .replaceAll("currentColor", s.color)
          .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
        return n;
      }
      if (
        cls === "cover" ||
        el.matches("main,.feature,.pick,.detail,.end .row,aside")
      ) {
        const copy = el.cloneNode(false);
        copy.setAttribute("style", "");
        for (const k of [
          "background",
          "background-size",
          "background-position",
          "background-repeat",
          "color",
          "--wash",
          "--fibre",
          "--spray",
          "--paper",
          "--green",
          "--soft",
          "--forest",
        ])
          copy.style.setProperty(k, s.getPropertyValue(k));
        if (cls === "cover") n.art = el.outerHTML;
        else n.art = copy.outerHTML;
        if (cls === "cover") return n;
      }
      if (tag === "progress" || el.type === "range") {
        n.ratio = (el.value - num(el.min)) / (el.max - num(el.min));
        return n;
      }
      function text(value, r, style = s) {
        if (!value.trim()) return;
        let size = num(style.fontSize),
          lh = num(style.lineHeight) || size * 1.2;
        const multi = r.height > lh * 1.45;
        n.children.push({
          ...rect(r),
          x: multi ? b.x : r.x,
          width: multi ? b.width : r.width,
          y: r.y + (r.height - Math.max(1, Math.round(r.height / lh)) * lh) / 2,
          text: value.trim(),
          size,
          lh,
          weight: num(style.fontWeight),
          family: style.fontFamily,
          italic: style.fontStyle === "italic",
          spacing: num(style.letterSpacing),
          color: style.color,
          align:
            style.direction === "rtl"
              ? "RIGHT"
              : style.textAlign.includes("center")
                ? "CENTER"
                : "LEFT",
        });
      }
      if (tag === "input")
        text(
          el.value || el.placeholder,
          { ...b, y: b.y + (b.height - 20) / 2, height: 20 },
          getComputedStyle(el, "::placeholder"),
        );
      for (let i = 0; i < el.childNodes.length; i++) {
        const k = el.childNodes[i];
        if (k.nodeType === 1) {
          const c = walk(k);
          if (c) n.children.push(c);
        } else if (k.nodeType === 3) {
          const r = document.createRange();
          r.setStart(k, 0);
          let v = k.data;
          while (el.childNodes[i + 1]?.nodeType === 3) {
            i++;
            v += el.childNodes[i].data;
          }
          r.setEnd(el.childNodes[i], el.childNodes[i].length);
          text(v, r.getBoundingClientRect());
        }
      }
      return n;
    }
    return walk(document.querySelector("main"));
  });
  const art = await p.context().newPage();
  await art.goto(p.url().split("#")[0]);
  await art.evaluate(() => {
    document.body.innerHTML = '<div id="art"></div>';
    document.body.style.background = "transparent";
  });
  async function visit(n) {
    if (n.art) {
      const key = n.art + n.width + n.height;
      if (!cache.has(key)) {
        const w = Math.ceil(n.width),
          h = Math.ceil(n.height);
        await art.evaluate(
          ({ html, w, h }) => {
            const box = document.querySelector("#art");
            box.innerHTML = html;
            const a = box.firstChild;
            a.style.cssText +=
              ";position:absolute;inset:0 auto auto 0;display:block;transform:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;width:" +
              w +
              "px;height:" +
              h +
              "px;max-width:none;max-height:none;animation:none";
          },
          { html: n.art, w, h },
        );
        const bytes = await art.screenshot({
          clip: { x: 0, y: 0, width: w, height: h },
          omitBackground: true,
        });
        const filename = "asset-" + cache.size + ".png";
        fs.writeFileSync(".layers/" + filename, bytes);
        cache.set(key, filename);
      }
      n.asset = cache.get(key);
      delete n.art;
    }
    for (const c of n.children || []) await visit(c);
  }
  await visit(tree);
  await art.close();
  fs.writeFileSync(".layers/" + name + ".json", JSON.stringify(tree));
  console.log(name, cache.size);
}
