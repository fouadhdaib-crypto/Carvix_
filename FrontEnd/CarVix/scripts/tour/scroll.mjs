// Run with npm run test:scroll while Vite or the preview server is running.
// Record unique poses separately from refresh callbacks. Timing is diagnostic,
// since display refresh rate and CPU load vary between machines.
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1605, height: 949 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(6000);
  await page.goto(process.env.TOUR_URL || "http://localhost:5173/");
  await page.waitForSelector("html.lenis canvas[data-frame]");
  await page.waitForTimeout(500);
  const results = await page.evaluate(async () => {
    const canvas = document.querySelector(".story canvas");
    const distance =
      document.querySelector(".story").offsetHeight - innerHeight;
    const duration = 4000;
    let changes = 0,
      refreshes = 0,
      reversed = 0;
    const start = performance.now();
    let last = start,
      previous = Number(canvas.dataset.frame);
    const intervals = [];
    await new Promise((done) => {
      function advance(now) {
        const fraction = Math.max(0, now - start) / duration;
        if (fraction >= 1) return done();
        const id = Number(canvas.dataset.frame);
        if (id !== previous) {
          if (id < previous) reversed++;
          changes++;
          intervals.push(now - last);
          previous = id;
          last = now;
        }
        refreshes++;
        scrollTo({ top: distance * fraction * 0.29, behavior: "instant" });
        requestAnimationFrame(advance);
      }
      requestAnimationFrame(advance);
    });
    intervals.sort((a, b) => a - b);
    const seconds = (performance.now() - start) / 1000;
    return {
      refreshes,
      changes,
      reversed,
      refreshHz: +(refreshes / seconds).toFixed(1),
      posesPerSecond: +(changes / seconds).toFixed(1),
      p95Milliseconds: +(
        intervals[Math.floor(intervals.length * 0.95)] || 0
      ).toFixed(1),
      longestGapMs: Math.round(intervals.at(-1) || 0),
    };
  });
  console.log(results);
  assert.ok(results.changes > 0);
  assert.equal(results.reversed, 0);
  await page.waitForFunction(
    () => document.querySelector("canvas").dataset.resolution === "1920",
  );
  // Drive real wheel input, checking that intermediate scroll positions
  // occur and that a reverse gesture settles on the opening pose.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(
    () => document.querySelector("canvas").dataset.frame === "-24",
  );
  await page.evaluate(() => {
    window.samples = [];
    window.addEventListener("scroll", () => window.samples.push(scrollY), {
      passive: true,
    });
  });
  await page.mouse.wheel(0, 520);
  await page.waitForFunction(() => scrollY >= 519);
  const samples = await page.evaluate(() => window.samples);
  assert.ok(
    samples.some((y) => y > 0 && y < 519),
    "Wheel must ease through intermediate positions",
  );
  await page.mouse.wheel(0, -600);
  await page.waitForFunction(
    () =>
      scrollY === 0 && document.querySelector("canvas").dataset.frame === "-24",
  );
  await page.locator(".caption button").click();
  await page.waitForFunction(
    () =>
      document.querySelector("canvas").dataset.frame === "105" &&
      !document.documentElement.classList.contains("lenis-scrolling"),
  );
  await page.locator(".pins button").first().click();
  const locked = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 310);
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(() => scrollY), locked);
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector("html.lenis", { state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector("html.lenis canvas[data-frame]");
  assert.deepEqual(errors, []);
  console.log("Wheel, reverse, chapters, dialog and motion preference OK");
} finally {
  await browser.close();
}
