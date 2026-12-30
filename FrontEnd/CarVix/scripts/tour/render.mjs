// Offline renderer. Run from the CarVix root with node scripts/tour/render.mjs.
import {
  detailFrames as poses,
  tourFrames,
} from "../../src/features/landing/frames.js";
import fs from "node:fs";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  page.on("console", (m) => console.log(m.text()));
  await page.route("**/*", async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!file)
      return route.fulfill({
        contentType: "text/html",
        body:
          '<script type="importmap">' +
          JSON.stringify({
            imports: {
              three: "/node_modules/three/build/three.module.js",
              "three/addons/": "/node_modules/three/examples/jsm/",
            },
          }) +
          "</script>",
      });
    if (
      file.startsWith("node_modules/three/") ||
      file === "scripts/tour/studio.js" ||
      file === "scripts/tour/bmw-m4.glb"
    )
      return route.fulfill({ path: file });
    return route.abort();
  });
  await page.goto("http://studio.local/");
  const missing = process.argv.includes("--missing");
  const stills = process.argv.includes("--stills");
  const test = process.argv
    .slice(2)
    .filter((arg) => arg !== "--stills" && arg !== "--missing")
    .map(Number);

  const folder = "public/tour";
  fs.mkdirSync(folder + "/small", { recursive: true });
  fs.mkdirSync(folder + "/detail", { recursive: true });
  if (test.length) fs.mkdirSync("node_modules/.checks", { recursive: true });
  await page.evaluate(
    async ({ test }) => {
      window.capture = await (
        await import("/scripts/tour/studio.js")
      ).setup(test ? 960 : 2880, test);
    },
    { test: test.length > 0 },
  );
  const start = Date.now();
  for (const i of stills
    ? poses
    : test.length
      ? test
      : [...tourFrames, 301, 302, 303, 304]) {
    if (
      missing &&
      !test.length &&
      fs.existsSync(folder + "/" + i + ".webp") &&
      (i > 300 || fs.existsSync(folder + "/small/" + i + ".webp")) &&
      (!poses.includes(i) || fs.existsSync(folder + "/detail/" + i + ".webp"))
    )
      continue;
    const data = await page.evaluate(
      ({ i, detail }) => window.capture(i, detail),
      { i, detail: !test.length && poses.includes(i) },
    );
    const path = test.length
      ? "node_modules/.checks/still" + i + ".jpg"
      : folder + "/" + i + ".webp";
    function save(file, url) {
      fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
    }
    if (!test.length && data[2])
      save(folder + "/detail/" + i + ".webp", data[2]);
    if (stills) continue;
    save(path, test.length ? data : data[0]);
    if (!test.length && data[1])
      save(folder + "/small/" + i + ".webp", data[1]);
    if (test.length || (i - 0.25) % 10 === 0)
      console.log(i, Date.now() - start);
  }
} finally {
  await browser.close();
}
