import { chromium } from "playwright-core";
import fs from "node:fs";
import { capture } from "./capture.mjs";
const layers = process.argv.includes("--layers");
if (layers) fs.mkdirSync(".layers", { recursive: true });
let browser = await chromium.launch({
  executablePath:
    process.env.HOME +
    "/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell",
});
let context = await browser.newContext({
  viewport: { width: 393, height: 852 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
let p = await context.newPage();
p.setDefaultTimeout(2700);
p.on("pageerror", console.error);
await p.goto("file://" + process.cwd() + "/Folio.html");
const snap = async (name) => {
  await p.evaluate(() => document.fonts.ready);
  if (layers) return capture(p, name);
  await p.screenshot({ path: name + ".png" });
  for (const width of [320, 375, 393, 430, 768, 844]) {
    await p.setViewportSize({ width, height: width === 844 ? 390 : 852 });
    const report = await p.evaluate(() =>
      [...document.querySelectorAll("main,section,.chips,aside,.reader,.tools")]
        .filter((e) => e.scrollWidth > e.clientWidth + 1)
        .map((e) => e.className || e.tagName),
    );
    if (report.length) console.log("overflow", width, name, report);
    if (name === "01 Home")
      console.log(width, await p.locator(".shelf").boundingBox());
  }
  await p.setViewportSize({ width: 393, height: 852 });
  console.log(name);
};
const click = (t) =>
  p.getByRole("button", { name: t, exact: true }).last().click();
await snap("01 Home");
console.log(
  await p.evaluate(() =>
    Array.from(document.fonts, (f) => [f.family, f.status]),
  ),
);
await click("The story so far");
await snap("04b Recap");
await p.keyboard.press("Shift+Tab");
if (!(await p.locator("aside :focus").count())) throw Error("modal trap");
await p.keyboard.press("Escape");
if (!(await p.locator(".recap:focus").count())) throw Error("return focus");
await click("The story so far");
await click("Continue reading");
await snap("04 Reader");
await click("Chapter 12 · 25% Tap for controls");
await snap("04a Controls");
await click("Appearance");
await snap("04c Appearance");
await click("Close");
await click("Language");
await snap("04d Language");
await click("简体中文");
await p.locator(".reader").click({ position: { x: 10, y: 175 } });
await snap("04e Chinese");
await click("Finish excerpt");
await snap("05 End");
await click("Explore this book");
await snap("03 Detail");
await click("Back");
await click("Back to library");
await click("Discover");
await snap("02 Discover");
await p.getByPlaceholder("Search by title or author").fill("Kafka");
await p.locator(".grid button").click();
await click("Save to shelf");
await click("Start reading");
await p.locator(".reader").click({ position: { x: 10, y: 175 } });
await click("Language");
await click("العربية");
await p.locator(".reader").click({ position: { x: 10, y: 175 } });
await snap("04f Arabic");
for (let width of [320, 393, 430]) {
  await p.setViewportSize({ width, height: 740 });
  if (
    await p.locator("article").evaluate((el) => el.scrollWidth > el.clientWidth)
  )
    throw Error("overflow");
}
await p.locator(".reader").click({ position: { x: 10, y: 175 } });
await click("Contents");
await click("Paragraph 2");
await click("Recap");
if ((await p.locator("aside article").innerText()).includes("تحركت"))
  throw Error("spoiler");
await click("Close");
await click("Appearance");
await p.locator('[aria-label="Text size"]').press("ArrowRight");
await click("Close");
await p.reload();
console.log(
  await p.locator(".hint").innerText(),
  await p.locator("article").evaluate((el) => el.style.fontSize),
);
await p.setViewportSize({ width: 393, height: 852 });
await p.locator(".hint").click();
await click("Appearance");
await click("Night");
await p.locator('[aria-label="Text size"]').press("End");
await click("Close");
await p.locator(".reader").click({ position: { x: 12, y: 140 } });
await p.locator(".reader").evaluate((el) => (el.scrollTop = 0));
await snap("04g Night");
await p.goto("file://" + process.cwd() + "/Design.html");
if (!layers)
  await p.pdf({
    path: "Design.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
await browser.close();
