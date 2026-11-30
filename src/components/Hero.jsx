import { useEffect, useRef, useState } from "react";

const SCENE_MS = 3600;
const pad = (n) => String(n).padStart(2, "0");

const MARKS = {
  "C#": "C#",
  JavaScript: "JS",
  React: "\u269B",
  "HTML & CSS": "</>",
  MySQL: "DB",
  Luau: "Lu",
  "Git & GitHub": "Git",
};

function Words({ s, as: Tag = "div" }) {
  let k = 0;
  return (
    <Tag className="h-words" aria-label={s.lines.join(" ")}>
      {s.kick && <span className="h-kick" aria-hidden="true">{s.kick}</span>}
      {s.lines.map((l) => (
        <span key={l} className="h-mega" aria-hidden="true">
          {[...l].map((c) => (
            <span key={k} className="h-ch" style={{ "--i": k++ }}>
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

/* Chips travel a tilted ellipse around the head: behind it, then in front. */
function Orbit({ heroRef, skills }) {
  const chips = useRef([]);
  const ring = useRef(null);
  useEffect(() => {
    const hero = heroRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf, angle = 0.6, boost = 0;
    let last = performance.now(), lastY = window.scrollY;
    let tx = 0, ty = 0, mx = 0, my = 0;
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; };
    size();
    const ro = new ResizeObserver(() => { size(); if (reduce) frame(performance.now()); });
    ro.observe(hero);
    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / W - 0.5;
      ty = (e.clientY - r.top) / H - 0.5;
    };
    hero.addEventListener("mousemove", onMove);
    const N = skills.length, TILT = (-9 * Math.PI) / 180;

    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const y = window.scrollY;
      boost = boost * 0.92 + (y - lastY) * 0.0007; lastY = y;
      if (!reduce) angle += dt * 0.5 + boost;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;

      const mobile = W <= 768;
      const bh = H * (mobile ? 0.62 : 0.78), bw = (bh * 1202) / 972;
      const cx = W / 2 + (0.6 - 0.5) * bw - mx * 36;
      const cy = H - bh + 0.25 * bh - my * 22;
      const rx = bw * (mobile ? 0.4 : 0.36), ry = bh * 0.13;
      const k = mobile ? 0.72 : 1;

      if (ring.current) {
        const st = ring.current.style;
        st.width = rx * 2 + "px"; st.height = ry * 2 + "px";
        st.transform = `translate(${cx - rx}px,${cy - ry}px) rotate(${TILT}rad)`;
      }
      let front = -2, fi = 0;
      for (let n = 0; n < N; n++) {
        const el = chips.current[n]; if (!el) continue;
        const a = angle + (n * Math.PI * 2) / N;
        const xr = Math.cos(a) * rx, yr = Math.sin(a) * ry, z = Math.sin(a);
        const x = cx + xr * Math.cos(TILT) - yr * Math.sin(TILT);
        const yy = cy + xr * Math.sin(TILT) + yr * Math.cos(TILT);
        const d = (z + 1) / 2;
        const sc = (0.62 + 0.6 * d) * k;
        el.style.transform = `translate(${x - 32}px,${yy - 32}px) perspective(500px) rotateY(${(-Math.cos(a) * 28).toFixed(1)}deg) rotateX(${(10 - z * 8).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = (0.5 + 0.5 * d).toFixed(2);
        el.style.zIndex = z > 0 ? 4 : 1;
        if (z > front) { front = z; fi = n; }
      }
      chips.current.forEach((el, n) => el && el.classList.toggle("on", n === fi && front > 0.55));
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); hero.removeEventListener("mousemove", onMove); };
  }, [heroRef, skills.length]);

  return (
    <>
      <div className="h-ring" ref={ring} aria-hidden="true" />
      {skills.map((sk, n) => (
        <div
          key={sk}
          className="h-chip"
          ref={(el) => (chips.current[n] = el)}
          data-fig={`FIG. ${pad(n + 1)}`}
          aria-hidden="true"
        >
          <b>{MARKS[sk] || sk.slice(0, 2)}</b>
          <em>{sk}</em>
        </div>
      ))}
    </>
  );
}

function Timecode() {
  const ref = useRef(null);
  useEffect(() => {
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const e = t - t0;
      if (ref.current)
        ref.current.textContent = `00:${pad(Math.floor(e / 60000) % 60)}:${pad(
          Math.floor(e / 1000) % 60
        )}:${pad(Math.floor(e / 40) % 25)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span ref={ref}>00:00:00:00</span>;
}

export default function Hero({ name, tagline, skills, githubUrl }) {
  const short = name.toUpperCase().split(" ")[0];
  const scenes = [
    { kick: "I\u2019M", lines: [short], tag: "Identity", cat: 0 },
    { kick: "", lines: ["FULL-STACK", "BUILDER"], tag: "Web", cat: 1 },
    { kick: "", lines: ["GAME SYSTEMS", "DEV"], tag: "Games", cat: 2 },
  ];
  const cats = ["Web apps", "Backend", "Game systems"];

  const [i, setI] = useState(0);
  const heroRef = useRef(null);
  const coords = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = setInterval(() => setI((v) => (v + 1) % scenes.length), SCENE_MS);
    return () => {
      clearInterval(a);
    };
  }, [scenes.length]);

  const s = scenes[i];
  const onMove = (e) => {
    if (coords.current)
      coords.current.textContent = `X ${String(Math.round(e.clientX)).padStart(4, "0")} Y ${String(Math.round(e.clientY)).padStart(4, "0")}`;
  };

  return (
    <section
      ref={heroRef}
      className={`hero${i === 2 ? " is-inverted" : ""}`}
      onMouseMove={onMove}
    >
      <div className="h-frame" aria-hidden="true" />

      <div className="h-layer">
        <Words key={i} s={s} as="h1" />
      </div>
      <div className="h-sil" aria-hidden="true" />
      <div className="h-layer h-front" aria-hidden="true">
        <Words key={i} s={s} />
      </div>

      <Orbit heroRef={heroRef} skills={skills} />
      <i className="h-sweep" key={"w" + i} aria-hidden="true" />
      <div className="h-grain" aria-hidden="true" />

      <ul className="h-cats">
        {cats.map((c, n) => (
          <li key={c} className={n === s.cat ? "on" : ""}>
            / {c}
          </li>
        ))}
      </ul>
      <span className="h-coords" ref={coords}>
        X 0000 Y 0000
      </span>

      <div className="h-bottom">
        <p className="hero-tagline">{tagline}</p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">
            See the work &darr;
          </a>
          <a href={githubUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
            GitHub &rarr;
          </a>
        </div>
      </div>

      <div className="h-hud">
        <Timecode />
        <span>
          {pad(i + 1)} / {pad(scenes.length)} {"\u2014"} {s.tag}
        </span>
        <span className="h-hud-end">Portfolio 2026</span>
        <i className="h-prog" key={i} />
      </div>
    </section>
  );
}
