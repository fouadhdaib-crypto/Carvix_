import { detailFrames, extraFrame } from "./frames.js";

// Time runs backwards through the same camera path while closing the hood.
// Quarter-steps are independent renders, so no image blending is needed.
const stops = [
  [0, -24],
  [0.073, 0],
  [0.16, 44],
  [0.295, 105],
  [0.39, 105],
  [0.492, 166],
  [0.59, 210],
  [0.71, 270],
  [0.735, 270],
  [0.788, 296],
  [0.835, 315],
  [0.88, 338],
  [0.965, 405],
  [1, 405],
];
export function tickAt(progress) {
  for (let i = 1; i < stops.length; i++) {
    const [end, last] = stops[i];
    if (progress <= end) {
      const [start, first] = stops[i - 1];
      const value =
        first + ((last - first) * (progress - start)) / (end - start);
      if (Math.abs(value - (105 + extraFrame)) < 0.0625)
        return 105 + extraFrame;
      return Math.round(4 * value) / 4;
    }
  }
  return 405;
}

export function asset(tick) {
  if (tick <= 105) return tick;
  if (tick <= 210) return 210 - tick;
  return tick - 105;
}

export function createSequence(canvas, requestDraw) {
  const ctx = canvas.getContext("2d", { alpha: true });
  let disposed = false;
  const blobs = new Map(),
    images = new Map(),
    pending = new Map(),
    failed = new Set();
  let tick = -24,
    direction = 1,
    queue = [],
    preload = [],
    displayed = null,
    compact = false;
  let layoutKey = "",
    rect,
    bytes = 0,
    decoded = 0;
  const MB = 1024 * 1024;
  const constrained =
    navigator.connection?.saveData || navigator.deviceMemory <= 4;
  const url = (id, small) => "/tour/" + (small ? "small/" : "") + id + ".webp";

  function fullUrl(id) {
    if (!constrained && canvas.width > 1920 && detailFrames.includes(id)) {
      const detail = "/tour/detail/" + id + ".webp";
      if (!failed.has(detail)) return detail;
    }
    return url(id, false);
  }
  function resize(w, h) {
    compact = w <= 760;
    const scale = Math.min(
      devicePixelRatio,
      (compact ? 1152 : 2880) / Math.min(w, h * 2.02),
      Math.sqrt(4800000 / (w * h)),
    );
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    layoutKey = "";
    queue = [];
    preload = [];
  }

  function trim() {
    // Account for pixels, not just frame count. A 1080p image costs ~8 MiB.
    for (const [key, image] of images) {
      if (decoded <= (constrained ? 40 : compact ? 56 : 100) * MB) break;
      if (key === displayed || queue.includes(key)) continue;
      decoded -= image.width * image.height * 4;
      image.close();
      images.delete(key);
    }
  }

  async function prepare(key) {
    const controller = new AbortController();
    pending.set(key, controller);
    const { signal } = controller;
    try {
      let blob = blobs.get(key);
      if (blob) {
        blobs.delete(key);
        blobs.set(key, blob);
      } else {
        const response = await fetch(key, {
          signal,
          priority: queue.includes(key) ? "auto" : "low",
        });
        if (!response.ok) throw Error("HTTP " + response.status);
        blob = await response.blob();
        if (signal.aborted) return;
        bytes += blob.size;
        blobs.set(key, blob);
        for (const [old, b] of blobs) {
          if (bytes <= (constrained ? 10 : compact ? 16 : 32) * MB) break;
          bytes -= b.size;
          blobs.delete(old);
        }
      }
      if (signal.aborted || !queue.includes(key)) return;
      const image = await createImageBitmap(blob);
      if (signal.aborted || !queue.includes(key)) {
        image.close();
        return;
      }
      images.set(key, image);
      decoded += image.width * image.height * 4;
      trim();
      if (displayed !== queue[0]) requestDraw();
    } catch (error) {
      if (!signal.aborted) {
        failed.add(key);
        if (queue[0] === key) queue = [];
        console.warn("Tour frame unavailable", key, error);
        requestDraw();
      }
    } finally {
      pending.delete(key);
      if (!disposed) pump();
    }
  }

  function pump() {
    for (const key of queue) {
      if (pending.size >= (constrained ? 3 : 5)) break;
      if (!images.has(key) && !pending.has(key) && !failed.has(key))
        prepare(key);
    }
    // Store the outer window compressed. Only spend idle fetch capacity on
    // these requests so the near window always gets priority.
    for (const key of preload) {
      if (pending.size >= 2) break;
      if (
        !blobs.has(key) &&
        !images.has(key) &&
        !pending.has(key) &&
        !failed.has(key)
      )
        prepare(key);
    }
  }

  let inMotion = false,
    pace = 0,
    spacing = 0.25,
    lastChange = 0;
  function plan(next, moving) {
    const delta = next - tick;
    if (!delta && queue.length && moving === inMotion && !failed.has(queue[0]))
      return;
    inMotion = moving;
    const now = performance.now();
    if (!moving || now - lastChange > 130 || delta * direction < 0) {
      pace = 0;
      spacing = 0.25;
    } else if (delta) {
      // Each grid is a subset of the finer one. Predict about one new image
      // per 60 Hz refresh, with hysteresis when velocity is near a threshold.
      const rate = (Math.abs(delta) * 1000) / Math.max(8, now - lastChange);
      pace = 0.72 * pace + 0.28 * Math.min(rate, 480);
      while (spacing < 8 && pace > spacing * (constrained ? 65 : 106)) spacing *= 2;
      while (spacing > 0.25 && pace < spacing * (constrained ? 25 : 40)) spacing /= 2;
    }
    lastChange = now;
    if (delta) direction = Math.sign(delta);
    tick = next;
    const desired = new Set();
    function include(t, current = false) {
      if (t < -24 || t > 405) return;
      const id = asset(t);
      // Keep the scrolling window cheap to decode, then refine the exact
      // pose once motion stops. Always retain the detailed chapter stills.
      const small =
        !current ||
        (compact && canvas.width <= 760) ||
        (moving && !detailFrames.includes(id));
      let key = small ? url(id, true) : fullUrl(id);
      if (failed.has(key)) key = url(id, !small);
      desired.add(key);
    }
    const anchor =
      (direction > 0 ? Math.floor(tick / spacing) : Math.ceil(tick / spacing)) *
      spacing;
    // Anchor in the direction already traversed to avoid running ahead.
    if (
      !moving ||
      detailFrames.includes(asset(tick)) ||
      tick === extraFrame + 105 ||
      Math.abs(delta) > 5
    )
      include(tick, true);
    if (!desired.size) include(anchor);
    // Reserve room for both the displayed and incoming full-size still.
    const ahead = constrained ? 4 : compact ? 8 : 14;
    for (let i = 1; i <= ahead; i++) include(anchor + direction * i * spacing);
    for (let i = 1; i <= (constrained ? 2 : 4); i++)
      include(anchor - direction * i * spacing);
    queue = Array.from(desired);
    preload = [];
    if (moving && !constrained && pace > 5) {
      const range = Math.min(36, Math.ceil((0.55 * pace) / spacing));
      for (let i = ahead + 1; i <= range; i++) {
        const t = anchor + direction * i * spacing;
        if (t >= -24 && t <= 405) preload.push(url(asset(t), true));
      }
    }
    if (Math.abs(delta) > spacing * ahead) {
      for (const [key, c] of pending) if (!desired.has(key)) c.abort();
    }
    pump();
  }

  function paint(next, zoom, opening, moving, profile) {
    plan(next, moving);
    let chosen = displayed;
    let frameId = Number(canvas.dataset.frame);
    for (let i = 0; i <= 64; i++) {
      const t =
        i === 0
          ? tick
          : (direction > 0
              ? Math.ceil(tick * 4) - i
              : Math.floor(tick * 4) + i) / 4;
      if (t < -24 || t > 405) break;
      const candidate = asset(t);
      const full = fullUrl(candidate),
        small = url(candidate, true);
      if (images.has(full) || images.has(small)) {
        chosen = images.has(full) ? full : small;
        frameId = candidate;
        break;
      }
      if (candidate === frameId) break;
    }
    const bitmap = images.get(chosen);
    if (!bitmap) return;
    const w = canvas.width,
      h = canvas.height;
    const key = zoom + "," + opening + "," + profile;
    if (displayed === chosen && key === layoutKey) return;
    // Fill standard desktop viewports. Preserve the car's proportions on
    // portrait and ultrawide screens by extending only the studio backdrop.
    if (key !== layoutKey) {
      const dw = Math.round(
          Math.min(
            Math.max(w, Math.min(w * (1.035 - 0.035 * profile), (h * 16) / 9)),
            h * 2.02,
          ) * zoom,
        ),
        dh = Math.round((dw * 9) / 16);
      const x = Math.round(w * (0.5 - 0.11 * opening) - dw / 2);
      const y = Math.round(h * (0.5 + 0.09 * opening) - dh / 2);
      // Fade at the two edges of the camera gate on non-16:9 screens.
      // Extending pixels here would stretch the engine or the headlights.
      const margins = [];
      function edge(x0, y0, x1, y1) {
        const fade = ctx.createLinearGradient(x0, y0, x1, y1);
        fade.addColorStop(0, "#070707");
        fade.addColorStop(1, "#07070700");
        margins.push(fade);
      }
      const vertical = Math.min(dh * 0.105, Math.max(y, h - y - dh) * 0.85);
      if (vertical > 0) {
        edge(0, y, 0, y + vertical);
        edge(0, y + dh, 0, y + dh - vertical);
      }
      if (x > 0) {
        const inset = Math.min(dw * 0.026, x);
        edge(x, 0, x + inset, 0);
        edge(x + dw, 0, x + dw - inset, 0);
      }
      rect = { x, y, dw, dh, margins };
      layoutKey = key;
    }
    const { x, y, dw, dh, margins } = rect;
    if (y > 0 || x > 0 || y + dh < h || x + dw < w) {
      ctx.clearRect(0, 0, w, h);
    }
    ctx.drawImage(bitmap, x, y, dw, dh);
    if (margins.length) ctx.globalCompositeOperation = "destination-out";
    for (const fade of margins) {
      ctx.fillStyle = fade;
      ctx.fillRect(x, y, dw, dh);
    }
    if (margins.length) ctx.globalCompositeOperation = "source-over";
    // Touch the displayed entry so reverse scrolling reuses recent decodes.
    images.delete(chosen);
    images.set(chosen, bitmap);
    displayed = chosen;
    canvas.dataset.resolution = bitmap.width;
    canvas.dataset.frame = frameId;
    trim();
  }
  return {
    paint,
    resize,
    dispose() {
      disposed = true;
      for (const controller of pending.values()) controller.abort();
      for (const image of images.values()) image.close();
      images.clear();
      blobs.clear();
    },
  };
}
