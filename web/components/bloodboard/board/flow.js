import { frame, life, keep } from "./life";

// Every result is a drop. Drops flow, gather, bump and can be thrown. Results from one story are tied by threads.
export const Flow = (cv, opt = {}) => {
  const x = cv.getContext("2d"),
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    HUE = {
      low: ["#ffe2ac", "#ffb84d", "#c97a12"],
      high: ["#ffc2cb", "#ff5a72", "#b3152f"],
      in: ["#dff7f3", "#7fcfc7", "#2f8f86"],
      none: ["#a9c4c0", "#5f827d", "#3b5a56"],
    };
  let B = [],
    G = [],
    W = 0,
    H = 0,
    D = 1,
    mode = opt.mode || "flow",
    raf = 0,
    last = 0,
    t = 0,
    seen = false,
    grab = null,
    sel = null,
    P = { x: -999, y: -999, vx: 0, vy: 0 },
    touched = false,
    demo = 0,
    rip = [],
    queue = [],
    paper = 0;
  const spr = {};
  for (const k in HUE) {
    const c = (spr[k] = document.createElement("canvas"));
    c.width = c.height = 160;
    const g = c.getContext("2d"),
      q = g.createRadialGradient(58, 48, 4, 80, 80, 78);
    q.addColorStop(0, HUE[k][0]);
    q.addColorStop(0.42, HUE[k][1]);
    q.addColorStop(1, HUE[k][2]);
    g.fillStyle = q;
    g.beginPath();
    g.arc(80, 80, 78, 0, 7);
    g.fill();
    g.fillStyle = "#ffffffa6";
    g.beginPath();
    g.ellipse(54, 42, 17, 9, -0.7, 0, 7);
    g.fill();
  }
  const rnd = (a, b) => a + Math.random() * (b - a),
    kin = (b) => (b.off && b.story ? B.filter((o) => o !== b && o.story === b.story) : []);
  const size = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    W = r.width;
    H = r.height;
    D = Math.min(2, devicePixelRatio || 1);
    cv.width = W * D;
    cv.height = H * D;
    lay();
  };
  // Radii shrink until every group fits the space
  const lay = () => {
    const base = Math.min(1, Math.sqrt((W * H) / 560000)),
      set = (k) =>
        B.forEach(
          (b) => (b.r = (b.off ? (W < 600 ? 35 : 41) : mode === "flow" || mode === "pour" ? (W < 600 ? 10 : 14) : W < 600 ? 7 : 11) * k),
        );
    G = [];
    if (mode === "flow" || mode === "pour") {
      set(mode === "pour" ? (W < 600 ? 0.5 : 0.62) : W < 600 ? 0.92 : Math.max(0.8, base));
      return;
    }
    const keys = [];
    B.forEach((b) => {
      const k = mode === "body" ? b.sys : b.off ? b.story : "ok";
      let g = keys.find((z) => z.k === k);
      if (!g) keys.push((g = { k, b: [] }));
      g.b.push(b);
      b.g = g;
    });
    keys.sort((a, b) => (a.k === "ok") - (b.k === "ok"));
    for (let k = W < 600 ? 0.95 : 1.05; k > 0.3; k -= 0.04) {
      set(k);
      let rows = [[]],
        w = 0;
      keys.forEach((g) => {
        g.R = Math.sqrt(g.b.reduce((s, b) => s + (b.r + 1.5) ** 2, 0)) * 1.13 + 4;
        g.w = Math.max(g.R * 2, W < 600 ? 92 : 118) + 12;
        if (w + g.w > W - 10 && w) {
          rows.push([]);
          w = 0;
        }
        rows.at(-1).push(g);
        w += g.w;
      });
      const hs = rows.map((r) => Math.max(...r.map((g) => g.R * 2)) + 50),
        tot = hs.reduce((a, b) => a + b, 0);
      if (tot > H - 8 && k > 0.36) continue;
      let y = (H - tot) / 2;
      rows.forEach((r, i) => {
        const sum = r.reduce((s, g) => s + g.w, 0),
          gap = (W - sum) / (r.length + 1);
        let cx = gap;
        r.forEach((g) => {
          g.x = cx + g.w / 2;
          g.y = y + (hs[i] - 44) / 2;
          g.ly = y + hs[i] - 44 + 12;
          cx += g.w + gap;
        });
        y += hs[i];
      });
      G = keys;
      break;
    }
  };
  const step = (dt) => {
    t += dt;
    if (queue.length) {
      queue[0].w -= dt;
      while (queue.length && queue[0].w <= 0) {
        const b = queue.shift();
        b.w = 0;
        b.live = true;
        if (queue[0]) queue[0].w += b.w;
      }
    }
    const L = B.filter((b) => b.live),
      mates = grab ? kin(grab.b) : [];
    for (const b of L) {
      if (mode === "flow") {
        const n = (b.y / H) * 2 - 1,
          u = (1 - n * n * 0.75) * (W < 600 ? 46 : 72) + 8,
          v = Math.sin(b.x * 0.009 + t * 0.7 + b.ph) * 16;
        b.vx += (u - b.vx) * 1.5 * dt;
        b.vy += (v - b.vy) * 1.5 * dt;
        const m = 26 + b.r;
        if (b.y < m) b.vy += (m - b.y) * 16 * dt;
        if (b.y > H - m) b.vy -= (b.y - H + m) * 16 * dt;
        if (b.x > W + b.r + 12 && (!grab || !mates.includes(b))) {
          b.x = -b.r - rnd(6, 90);
          b.y = rnd(40 + b.r, H - 40 - b.r);
        }
      } else if (mode === "pour") {
        b.vy += 1300 * dt;
        b.vx *= 1 - 0.6 * dt;
        const l = opt.floor ? opt.floor(W)[0] : 0,
          r = opt.floor ? opt.floor(W)[1] : W;
        if (b.x < l + b.r) {
          b.x = l + b.r;
          b.vx = Math.abs(b.vx) * 0.4;
        }
        if (b.x > r - b.r) {
          b.x = r - b.r;
          b.vx = -Math.abs(b.vx) * 0.4;
        }
        if (b.y > H - b.r - 10) {
          b.y = H - b.r - 10;
          b.vy *= -0.25;
          b.vx *= 0.96;
        }
      } else if (b.g) {
        const q = 1 - Math.exp(-4.2 * dt);
        b.vx += (b.g.x - b.x) * 26 * dt;
        b.vy += (b.g.y - b.y) * 26 * dt;
        b.vx -= b.vx * q;
        b.vy -= b.vy * q;
      }
      const dx = b.x - P.x,
        dy = b.y - P.y,
        d = Math.hypot(dx, dy);
      if (!grab && d < 95) {
        const f = (1 - d / 95) * dt;
        b.vx += P.vx * 7 * f + dx * 5 * f;
        b.vy += P.vy * 7 * f + dy * 5 * f;
      }
    }
    if (grab) {
      const b = grab.b;
      b.vx = (grab.x - b.x) * 16;
      b.vy = (grab.y - b.y) * 16;
      mates.forEach((o, i) => {
        if (!o.live) return;
        const dx = b.x - o.x,
          dy = b.y - o.y,
          d = Math.hypot(dx, dy) || 1,
          want = (b.r + o.r) * 1.25 + (i % 3) * 16,
          f = Math.max(-60, d - want) * 30 * dt;
        o.vx += (dx / d) * f;
        o.vy += (dy / d) * f;
        o.vx *= 1 - 3.2 * dt;
        o.vy *= 1 - 3.2 * dt;
      });
    }
    P.vx *= 0.86;
    P.vy *= 0.86;
    for (const b of L) {
      const s = Math.hypot(b.vx, b.vy);
      if (s > 1500) {
        b.vx *= 1500 / s;
        b.vy *= 1500 / s;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (grab || b.free > 0) {
        if (mode !== "pour") b.y = Math.max(b.r + 4, Math.min(H - b.r - 4, b.y));
        if (mode !== "flow") b.x = Math.max(b.r, Math.min(W - b.r, b.x));
      }
    }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          const a = L[i],
            b = L[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            m = a.r + b.r + 1.5;
          if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= m) continue;
          const nx = dx / d,
            ny = dy / d,
            ma = grab?.b === a ? 0 : b.r * b.r,
            mb = grab?.b === b ? 0 : a.r * a.r,
            s = ma + mb || 1,
            o = (m - d) * 0.8;
          a.x -= (nx * o * ma) / s;
          a.y -= (ny * o * ma) / s;
          b.x += (nx * o * mb) / s;
          b.y += (ny * o * mb) / s;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) {
            const im = -rv * 0.75;
            a.vx -= (nx * im * ma) / s;
            a.vy -= (ny * im * ma) / s;
            b.vx += (nx * im * mb) / s;
            b.vy += (ny * im * mb) / s;
          }
        }
  };
  const threads = (b, list, a) => {
    x.lineCap = "round";
    list.forEach((o, i) => {
      if (!o.live) return;
      const mx = (b.x + o.x) / 2,
        my = (b.y + o.y) / 2 + 16 + Math.sin(t * 2 + i) * 8;
      if (Math.abs(b.x - o.x) > W * 0.8) return;
      x.beginPath();
      x.moveTo(b.x, b.y);
      x.quadraticCurveTo(mx, my, o.x, o.y);
      x.strokeStyle = `rgba(255,255,255,${0.5 * a})`;
      x.lineWidth = 2.5;
      x.stroke();
      const k = (t * 0.9 + i * 0.17) % 1,
        q = 1 - k;
      x.fillStyle = `rgba(255,255,255,${a})`;
      x.beginPath();
      x.arc(q * q * b.x + 2 * q * k * mx + k * k * o.x, q * q * b.y + 2 * q * k * my + k * k * o.y, 3.5, 0, 7);
      x.fill();
    });
  };
  const draw = () => {
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    if (mode === "flow") {
      for (const s of [0, 1]) {
        x.beginPath();
        for (let i = 0; i <= W + 20; i += 20) {
          const y = 12 + Math.sin(i * 0.009 + t * 0.7 + s) * 6;
          x.lineTo(i, s ? H - y : y);
        }
        x.strokeStyle = "#8fd3cd66";
        x.lineWidth = 5;
        x.stroke();
      }
    }
    if (mode === "pour" && paper > 0 && W > 860) {
      const [px, py, pw, ph] = opt.paper(W, H),
        done = B.length ? B.filter((b) => b.live).length / B.length : 0;
      x.globalAlpha = paper;
      x.save();
      x.translate(px + pw / 2, py + ph / 2);
      x.rotate(-0.05 + Math.sin(t * 1.4) * 0.012);
      x.fillStyle = "#fff";
      x.beginPath();
      x.roundRect(-pw / 2, -ph / 2, pw, ph, 14);
      x.fill();
      const n = 13;
      for (let i = 0; i < n; i++) {
        if (i / n < done) continue;
        const yy = -ph / 2 + 24 + (i * (ph - 40)) / n;
        x.fillStyle = i % 4 === 1 ? "#f3b9c2" : "#c4d9d5";
        x.beginPath();
        x.roundRect(-pw / 2 + 18, yy, pw * (0.34 + ((i * 7) % 5) * 0.04), 8, 4);
        x.roundRect(pw * 0.16, yy, pw * 0.2, 8, 4);
        x.fill();
      }
      x.restore();
      x.globalAlpha = 1;
    }
    if (mode === "story")
      G.forEach((g) => {
        if (g.k === "ok" || g.b.length < 2 || (grab && grab.b.g === g)) return;
        const c = g.b[0];
        threads(c, g.b.slice(1), 0.28);
      });
    const f = grab?.b || (sel?.off ? sel : null);
    if (f) threads(f, kin(f), 1);
    const fam = f ? [f, ...kin(f)] : null;
    for (const b of B) {
      if (!b.live) continue;
      const s = Math.hypot(b.vx, b.vy),
        k = Math.min(0.14, s / 4200),
        a = Math.atan2(b.vy, b.vx),
        pu = b.off && !calm ? 1 + Math.sin(t * 2.6 + b.ph) * 0.025 : 1;
      x.globalAlpha = fam && !fam.includes(b) ? 0.38 : 1;
      x.save();
      x.translate(b.x, b.y);
      x.rotate(a);
      x.scale(pu * (1 + k), pu * (1 - k));
      x.drawImage(spr[b.st], -b.r, -b.r, b.r * 2, b.r * 2);
      x.restore();
      if (b === sel) {
        x.beginPath();
        x.arc(b.x, b.y, b.r + 5, 0, 7);
        x.strokeStyle = "#fff";
        x.lineWidth = 3;
        x.stroke();
      }
      if (b.off && b.r > 21) {
        x.fillStyle = "#2b0008";
        x.textAlign = "center";
        x.textBaseline = "middle";
        const two =
            b.label.length > 11 && b.label.includes(" ")
              ? [b.label.slice(0, b.label.indexOf(" ")), b.label.slice(b.label.indexOf(" ") + 1)]
              : [b.label],
          fit = (s, px, wt, y) => {
            x.font = `${wt} ${px}px "DM Sans",sans-serif`;
            const w = x.measureText(s).width,
              m = b.r * 1.72;
            if (w > m) x.font = `${wt} ${(px * m) / w}px "DM Sans",sans-serif`;
            x.fillText(s, b.x, b.y + y);
          };
        fit(b.val, b.r * 0.54, 700, b.r > 27 ? -b.r * (two[1] ? 0.24 : 0.12) : 1);
        if (b.r > 27) two.forEach((l, i) => fit(l, b.r * 0.33, 650, b.r * (two[1] ? 0.2 + i * 0.33 : 0.4)));
      }
      x.globalAlpha = 1;
    }
    G.forEach((g) => {
      x.textAlign = "center";
      x.textBaseline = "top";
      x.fillStyle = "#fff";
      x.font = '600 15.5px "DM Sans",sans-serif';
      const [a, n] = opt.name(g.k, mode, g.b);
      x.fillText(a, g.x, g.ly);
      x.fillStyle = "#a9c6c2";
      x.font = '500 13.5px "DM Sans",sans-serif';
      x.fillText(n, g.x, g.ly + 19);
    });
    rip = rip.filter((r) => t - r.t < 0.7);
    rip.forEach((r) => {
      const k = (t - r.t) / 0.7;
      x.beginPath();
      x.arc(r.x, r.y, 14 + k * 90, 0, 7);
      x.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`;
      x.lineWidth = 3 * (1 - k) + 0.5;
      x.stroke();
    });
  };
  // Shows the pull once by itself, until the person touches it
  const ghost = (dt) => {
    if (touched || calm || mode === "pour") return;
    demo += dt;
    const b = B.find((o) => o.off && kin(o).length > 1);
    if (!b) return;
    if (demo > 3 && !grab && demo < 3.1 && b.live && b.x > 40 && b.x < W - 40) grab = { b, x: b.x, y: b.y, ox: b.x, oy: b.y, ghost: 1 };
    if (grab?.ghost) {
      const k = (demo - 3) / 2.6;
      if (k >= 1) grab = null;
      else {
        grab.x = Math.max(60, Math.min(W - 60, grab.ox + Math.sin(k * Math.PI * 2) * Math.min(170, W * 0.28)));
        grab.y = Math.max(50, Math.min(H - 50, H / 2 + Math.sin(k * Math.PI * 4) * H * 0.22));
      }
    }
  };
  const loop = (n) => {
    raf = 0;
    if (!seen || document.hidden) return;
    const dt = Math.min(0.033, (n - last) / 1000 || 0.016);
    last = n;
    ghost(dt);
    if (paper && !queue.length && mode === "pour") paper = Math.max(0, paper - dt * 1.6);
    step(dt);
    draw();
    raf = frame(loop);
  };
  const kick = () => {
    if (calm) {
      if (W && B.length) {
        B.forEach((b) => (b.live = true));
        queue = [];
        paper = 0;
        for (let i = 0; i < 260; i++) step(1 / 60);
        draw();
      }
      return;
    }
    if (!raf && seen) {
      last = performance.now();
      raf = frame(loop);
    }
  };
  const at = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    },
    hit = (px, py) =>
      B.filter((b) => b.live && Math.hypot(b.x - px, b.y - py) < Math.max(b.r + 4, 18)).sort(
        (a, b) => Math.hypot(a.x - px, a.y - py) - a.r - Math.hypot(b.x - px, b.y - py) + b.r,
      )[0];
  let down = null;
  cv.addEventListener(
    "pointerdown",
    (e) => {
      const [px, py] = at(e),
        b = hit(px, py);
      touched = true;
      rip.push({ x: px, y: py, t });
      P.x = px;
      P.y = py;
      if (!b) {
        B.forEach((o) => {
          const dx = o.x - px,
            dy = o.y - py,
            d = Math.hypot(dx, dy) || 1;
          if (d < 190) {
            o.vx += (dx / d) * (190 - d) * 5;
            o.vy += (dy / d) * (190 - d) * 5;
          }
        });
        sel = null;
        grab = null;
        opt.pick?.(null);
        kick();
        return;
      }
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
      grab = { b, x: px, y: py };
      down = { px, py, t: performance.now(), h: [[px, py, performance.now()]] };
      cv.style.cursor = "grabbing";
      if (calm) {
        sel = b;
        draw();
      }
    },
    { signal: life.signal },
  );
  cv.addEventListener(
    "touchstart",
    (e) => {
      const [px, py] = at(e.touches[0]);
      if (hit(px, py)) e.preventDefault();
    },
    { signal: life.signal, passive: false },
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      const [px, py] = at(e);
      if (grab && !grab.ghost && down) {
        grab.x = px;
        grab.y = py;
        down.h.push([px, py, performance.now()]);
        if (down.h.length > 6) down.h.shift();
        if (calm) {
          grab.b.x = px;
          grab.b.y = py;
          draw();
        }
        if (Math.hypot(px - down.px, py - down.py) > 8 && !down.told) {
          down.told = 1;
          opt.pick?.(grab.b.id, kin(grab.b).length, 1);
        }
      } else if (P.x > -900) {
        P.vx = Math.max(-60, Math.min(60, px - P.x));
        P.vy = Math.max(-60, Math.min(60, py - P.y));
      }
      P.x = px;
      P.y = py;
      if (!grab) cv.style.cursor = hit(px, py) ? "grab" : "";
    },
    { signal: life.signal },
  );
  const up = () => {
    if (!grab || grab.ghost || !down) return;
    const b = grab.b,
      h = down.h,
      a = h[0],
      z = h.at(-1),
      dt = Math.max(16, z[2] - a[2]) / 1000,
      tap = !down.told;
    grab = null;
    down = null;
    cv.style.cursor = "";
    if (tap) {
      sel = sel === b ? null : b;
      opt.pick?.(sel ? b.id : null, kin(b).length);
    } else {
      sel = null;
      if (performance.now() - z[2] < 90) {
        b.vx = (z[0] - a[0]) / dt;
        b.vy = (z[1] - a[1]) / dt;
      }
    }
    if (calm) draw();
  };
  cv.addEventListener("pointerup", up, { signal: life.signal });
  cv.addEventListener("pointercancel", up, { signal: life.signal });
  cv.addEventListener(
    "pointerleave",
    () => {
      P.x = P.y = -999;
      P.vx = P.vy = 0;
    },
    { signal: life.signal },
  );
  keep(
    new IntersectionObserver(
      (es) => {
        seen = es[0].isIntersecting;
        if (seen) {
          if (!W) size();
          kick();
        }
      },
      { threshold: 0.05 },
    ),
  ).observe(cv);
  document.addEventListener("visibilitychange", () => seen && kick(), { signal: life.signal });
  keep(
    new ResizeObserver(() => {
      const r = cv.getBoundingClientRect();
      if (r.width && (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1)) {
        size();
        kick();
      }
    }),
  ).observe(cv);
  return {
    load(items) {
      grab = sel = null;
      demo = 0;
      W = 0;
      B = items.map((i) => ({ ...i, x: 0, y: 0, vx: 0, vy: 0, r: 10, ph: Math.random() * 6.3, live: mode !== "pour" }));
      size();
      const S = [...B].sort(() => Math.random() - 0.5);
      if (mode === "pour") {
        paper = 1;
        const [px, py, pw, ph] = opt.paper(W || 800, H || 600);
        S.forEach((b, i) => {
          b.x = px + rnd(0.15, 0.85) * pw;
          b.y = py + ph * (0.12 + (0.8 * i) / S.length);
          b.vx = rnd(-160, 160);
          b.vy = rnd(-260, -40);
          b.w = i ? 2.9 / S.length : 0.7;
        });
        queue = S;
      } else
        S.forEach((b, i) => {
          b.x = rnd(-0.9, 0.95) * (W || 800);
          b.y = rnd(0.12, 0.88) * (H || 500);
          b.vx = 260;
        });
      kick();
    },
    mode(m) {
      mode = m;
      touched = true;
      grab = null;
      sel = null;
      opt.pick?.(null);
      if (m === "flow") G = [];
      lay();
      B.forEach((b) => {
        b.vx += rnd(-240, 240);
        b.vy += rnd(-240, 240);
      });
      kick();
    },
    stir() {
      touched = true;
      B.forEach((b) => {
        const dx = b.x - W / 2,
          dy = b.y - H / 2;
        b.vx += -dy * 2.6 + rnd(-260, 260);
        b.vy += dx * 1.5 + rnd(-420, 420);
      });
      kick();
    },
    pos: (id) => {
      const b = B.find((o) => o.id === id);
      return b && [b.x, b.y, b.r];
    },
    mates: (id) => kin(B.find((o) => o.id === id)).map((o) => [o.id, o.x, o.y]),
  };
};
