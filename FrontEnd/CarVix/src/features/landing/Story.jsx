import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useRef, useEffect } from "react";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { parts, engine, wheels } from "./parts";
import { createSequence, tickAt } from "./sequence";

export function Picture({ index }) {
  const part = parts[index];
  if (part.image)
    return (
      <img
        className="picture"
        alt=""
        src={"/tour/" + part.image + ".webp"}
        loading="lazy"
      />
    );
  return (
    <span
      className="picture engine-picture"
      style={{ backgroundPosition: engine.indexOf(index) * 50 + "% center" }}
    />
  );
}

const chapters = [
  ["Engine", 0.34],
  ["Profile", 0.72],
  ["Wheels", 0.99],
];
function jump(story, controller, progress) {
  const distance = story.offsetHeight - story.firstElementChild.offsetHeight;
  if (!distance) return document.querySelector("#parts").scrollIntoView();
  const top =
    window.scrollY + story.getBoundingClientRect().top + distance * progress;
  if (controller)
    controller.scrollTo(top, {
      duration: 1.45,
      easing: (t) => t * t * (3 - 2 * t),
    });
  else window.scrollTo({ top, behavior: "instant" });
}

function animate(story, scroll) {
  const stage = story.firstElementChild;
  const canvas = stage.querySelector("canvas");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let sequence,
    frame = null,
    progress,
    moving = false,
    settle,
    origin = 0,
    distance = 0,
    portrait = false;
  const track = stage.querySelector(".track");
  const elements = new Map(
    Array.from(stage.querySelectorAll("[data-layer]"), (el) => [
      el.dataset.layer,
      el,
    ]),
  );
  function fade(layer, value) {
    const el = elements.get(layer);
    const opacity = String(Math.round(value * 1000) / 1000);
    if (el.style.opacity !== opacity) el.style.opacity = opacity;
    const hidden = value < 0.5;
    if (el.inert !== hidden) el.inert = hidden;
  }
  function draw() {
    const step = (a, b) => {
      const t = Math.min(1, Math.max(0, (progress - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const opening = portrait ? 1 - step(0, 0.073) : 0;
    const zoom = portrait
      ? 1 +
        0.22 * opening +
        0.19 * step(0.06, 0.155) * (1 - step(0.51, 0.62)) +
        0.6 * step(0.74, 0.835) * (1 - step(0.86, 0.952))
      : 1;
    const tick = tickAt(progress);
    // Leave breathing room at the rear bumper during the side view.
    const profile = step(0.59, 0.69) * (1 - step(0.74, 0.8));
    sequence?.paint(tick, zoom, opening, moving, profile);
    fade("intro", 1 - step(0.001, 0.043));
    fade("engine", step(0.07, 0.118) * (1 - step(0.415, 0.475)));
    fade(
      "hotspots",
      canvas.dataset.frame === "105"
        ? step(0.282, 0.31) * (1 - step(0.378, 0.403))
        : 0,
    );
    fade("profile", step(0.565, 0.625) * (1 - step(0.737, 0.777)));
    fade("wheel", step(0.785, 0.84));
    fade("tags", Number(canvas.dataset.frame) >= 290 ? step(0.952, 0.975) : 0);
    fade("chapters", step(0.05, 0.09));
    track.style.transform = "scaleX(" + progress + ")";
    if (progress < 0.565) stage.dataset.section = "Engine";
    else if (progress < 0.78) stage.dataset.section = "Profile";
    else stage.dataset.section = "Wheels";
  }
  function schedule() {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      draw();
    });
  }

  function position() {
    const offset = window.scrollY - origin;
    story.toggleAttribute(
      "data-past",
      offset > distance + window.innerHeight * 0.15,
    );
    if (!distance || reduced.matches) return 0;
    return Math.min(1, Math.max(0, offset / distance));
  }

  // Lenis drives wheel input. Native touch and keyboard use the same scroll
  // position without another interpolation loop or an artificial frame cap.
  function sync() {
    const next = position();
    if (next === progress) return;
    progress = next;
    moving = true;
    clearTimeout(settle);
    settle = setTimeout(() => {
      moving = false;
      schedule();
    }, 95);
    schedule();
  }
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    distance = Math.max(0, story.offsetHeight - h);
    portrait = w / h <= 1.2;
    origin = window.scrollY + story.getBoundingClientRect().top;
    clearTimeout(settle);
    moving = false;
    if (reduced.matches) {
      scroll.current?.destroy();
      scroll.current = null;
      sequence?.dispose();
      sequence = null;
      delete canvas.dataset.frame;
    } else {
      if (!scroll.current)
        scroll.current = new Lenis({
          autoRaf: true,
          lerp: 0.135,
          anchors: true,
          prevent: (node) => node.tagName === "DIALOG",
        });
      if (!sequence) sequence = createSequence(canvas, schedule);
      sequence.resize(w, h);
    }
    progress = position();
    draw();
  }
  resize();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", resize);
  reduced.addEventListener("change", resize);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    scroll.current?.destroy();
    scroll.current = null;
    sequence?.dispose();
    window.removeEventListener("scroll", sync);
    window.removeEventListener("resize", resize);
    reduced.removeEventListener("change", resize);
  };
}

export default function Story({ open }) {
  const ref = useRef(null);
  const scroll = useRef(null);
  useEffect(() => animate(ref.current, scroll), []);
  return (
    <section
      ref={ref}
      className="story"
      aria-label="Explore the BMW M4 Competition"
    >
      <div className="stage">
        <div className="film">
          <picture>
            <source media="(max-width:760px)" srcSet="/tour/small/-24.webp" />
            <img
              className="poster"
              src="/tour/-24.webp"
              fetchPriority="high"
              alt="Graphite BMW M4 Competition"
            />
          </picture>
          <canvas
            aria-label="BMW M4 hood opening, S58 engine, side view and front wheel disassembly"
            role="img"
          />
          <div className="labels">
            <div className="pins" data-layer="hotspots">
              {engine.map((id, i) => (
                <button
                  key={id}
                  aria-label={parts[id].name}
                  onClick={() => open(id)}
                >
                  <span className="pin">
                    <Plus />
                  </span>
                  <span className="callout">{parts[id].name}</span>
                  <span className="pin-number">0{i + 1}</span>
                </button>
              ))}
            </div>
            <div className="tags" data-layer="tags">
              {wheels.map((id) => (
                <button key={id} onClick={() => open(id)}>
                  {parts[id].name}
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="intro" data-layer="intro">
          <div className="copy">
            <h1>
              Every part.
              <br />
              Perfect fit<em>.</em>
            </h1>
            <a className="cta" href="#parts">
              Find your parts <ArrowUpRight />
            </a>
          </div>
          <div className="caption">
            <button onClick={() => jump(ref.current, scroll.current, 0.34)}>
              <ArrowDown /> Scroll to explore
            </button>
            <span>
              BMW M4 Competition <i />
            </span>
          </div>
        </div>
        <div className="chapter motor" data-layer="engine">
          <small>01 / UNDER THE HOOD</small>
          <h2>
            BMW S58<em>.</em>
          </h2>
          <p>3.0L &nbsp; / &nbsp; Twin-turbo inline-six</p>
        </div>
        <div className="chapter" data-layer="profile">
          <small>02 / BMW M4 COMPETITION</small>
          <h2>
            Side profile<em>.</em>
          </h2>
        </div>
        <div className="chapter" data-layer="wheel">
          <small>03 / FRONT AXLE</small>
          <h2>
            Inside the wheel<em>.</em>
          </h2>
        </div>
        <div className="chapters" data-layer="chapters">
          {chapters.map(([name, position]) => (
            <button
              key={name}
              data-name={name}
              onClick={() => jump(ref.current, scroll.current, position)}
            >
              {name}
            </button>
          ))}
          <a href="#parts">
            Parts <ArrowUpRight />
          </a>
        </div>
        <div className="track" />
      </div>
    </section>
  );
}
