// Local regression check for the scroll sequence. Start Vite first.
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import {
  detailFrames,
  tourFrames,
  extraFrame,
} from "../../src/features/landing/frames.js";
import { asset, tickAt } from "../../src/features/landing/sequence.js";
import { readFileSync } from "node:fs";
import { engine, wheels, parts } from "../../src/features/landing/parts.js";

// Verify the new render sizes, including high-density chapter stills.
for (const [folder, width] of [
  ["", 1920],
  ["small/", 1152],
  ["detail/", 2880],
]) {
  for (const id of detailFrames) {
    const bytes = readFileSync("public/tour/" + folder + id + ".webp");
    const start = bytes.indexOf("VP8 ") + 14;
    assert.equal(bytes.readUInt16LE(start) & 16383, width);
    assert.equal(bytes.readUInt16LE(start + 2) & 16383, (width * 9) / 16);
  }
}
// Sweep the scroll range at subpixel intervals to catch unreachable poses
// and fractional URLs for which the renderer never produced an image.
const reachable = new Set();
for (let i = 0; i <= 100000; i++) reachable.add(asset(tickAt(i / 100000)));
assert.equal(reachable.size, 1298);
assert.deepEqual(reachable, new Set(tourFrames));
for (const folder of ["public/tour", "public/tour/small"]) {
  for (const frame of tourFrames) {
    const path = folder + "/" + frame + ".webp";
    const data = readFileSync(path);
    assert.equal(data.toString("ascii", 8, 12), "WEBP", path);
    assert.equal(data.readUInt32LE(4) + 8, data.length, path);
  }
}
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const viewport of [
    { width: 1804, height: 922 },
    { width: 1605, height: 949 },
    { width: 1376, height: 768 },
    { width: 390, height: 844 },
    { width: 2560, height: 1080 },
    { width: 768, height: 1024 },
  ]) {
    const p = await browser.newPage({ viewport });
    const errors = [];
    p.on("console", (message) => {
      if (message.text().startsWith("Tour frame unavailable"))
        errors.push(message.text());
    });
    p.on("pageerror", (error) => errors.push(error.message));
    p.on("response", (response) => {
      if (
        response.status() >= 400 ||
        (response.url().endsWith(".webp") &&
          response.headers()["content-type"]?.startsWith("text/html"))
      )
        errors.push(response.url());
    });
    p.setDefaultTimeout(5000);
    await p.goto(process.env.TOUR_URL || "http://localhost:5173/");
    const canvas = p.locator(".film canvas");
    async function go(progress, id) {
      await p.evaluate((t) => {
        const story = document.querySelector(".story");
        const distance =
          story.offsetHeight - story.firstElementChild.offsetHeight;
        scrollTo({
          top: scrollY + story.getBoundingClientRect().top + distance * t,
          behavior: "instant",
        });
      }, progress);
      await p.waitForFunction(
        (id) =>
          Number(document.querySelector(".film canvas").dataset.frame) === id,
        id,
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        viewport.width,
      );
    }
    async function buttons(selector, ids) {
      for (const id of ids) {
        const name = parts[id].name;
        await p.locator(selector).getByRole("button", { name }).click();
        assert.equal(await p.locator("dialog h3").innerText(), name);
        await p.keyboard.press("Escape");
        await p.locator("dialog").waitFor({ state: "hidden" });
      }
    }
    await go(0, -24);
    assert.equal(
      await p
        .locator(".poster")
        .evaluate((img) => new URL(img.currentSrc).pathname),
      viewport.width <= 760 ? "/tour/small/-24.webp" : "/tour/-24.webp",
    );
    const bounds = await canvas.boundingBox();
    assert.deepEqual(bounds, { x: 0, y: 0, ...viewport });
    if (viewport.width > 1920) {
      assert.ok(
        await p.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .some((e) => e.name.endsWith("/tour/detail/-24.webp")),
        ),
      );
    }
    await p.waitForSelector("html.lenis", { state: "attached" });
    await go(0.01, -20.75);
    await p.waitForFunction(
      () =>
        Number(document.querySelector("canvas").dataset.resolution) >=
        (innerWidth <= 760 ? 1152 : 1920),
    );
    await go(0.16, 44);
    await go(0.34, 105);
    await buttons(".pins", engine);
    await go(0.72, 165);
    await go(0.88 + ((extraFrame + 105 - 338) / 67) * 0.085, extraFrame);
    await go(0.99, 300);
    await buttons(".tags", wheels);
    await go(0.34, 105);
    await go(0, -24);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    await p.waitForSelector(".stage");
    assert.equal(
      await p.locator(".story").evaluate((el) => el.offsetHeight),
      viewport.height,
    );
    assert.equal(await canvas.getAttribute("data-frame"), null);
    assert.equal(await p.locator("html.lenis").count(), 0);
    assert.deepEqual(errors, []);
    await p.close();
    console.log("Tour OK", viewport);
  }
} finally {
  await browser.close();
}
