import { I } from "./more";
import { X } from "./words";
import { frame, keep, life } from "./life";

// The living body beside the lifestyle questions. The still figure is bent row by row so it breathes and leans, and it acts out each question.
// Plain 2D canvas, so it does not need WebGL. An illustration of the idea, never a result.
export const Living = (cv, val, cap, assets) => {
  const x = cv.getContext("2d"),
    W = 880,
    H = 1300,
    OX = 24,
    TAU = Math.PI * 2,
    b = document.createElement("canvas"),
    bx = b.getContext("2d");
  let play = !matchMedia("(prefers-reduced-motion:reduce)").matches,
    raf = 0,
    last = 0,
    t = 0,
    keys = [],
    idx = 0,
    kt = 0,
    lv = 0.5,
    to = 0.5,
    ph = 0,
    br = 0,
    bpm = 66,
    k = 1,
    hits = [],
    px = 0,
    tx = 0,
    seen = false,
    mv = 0,
    air = 0,
    beat = 0;
  const pic = (src) => {
      const i = new Image();
      i.onload = () => once();
      i.src = src;
      return i;
    },
    ok = (i) => i && i.complete && i.naturalWidth;
  const MAN = pic(assets + "/img/figure.webp");
  let fig = MAN,
    WOMAN;
  const ORG = { kidney: [416, 716, 190], liver: [356, 592, 190], thyroid: [416, 300, 104], heart: [474, 470, 132] },
    org = {},
    shown = { heart: 1 },
    ics = {};
  for (const o in ORG) org[o] = pic(`${assets}/img/real-${o}.webp`);
  const ico = (n) =>
    (ics[n] ||= pic(
      "data:image/svg+xml," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${I[n].replace(/class="f"/g, 'fill="#ffb84d" fill-opacity=".55" stroke="none"')}</svg>`,
        ),
    ));
  const MINT = "143,211,205",
    CORAL = "255,90,114",
    AMBER = "255,184,77",
    GREY = "196,205,203",
    WHITE = "255,255,255";

  // What the body does for each question: act, line under the figure, picture, how strong each answer is
  const FOOD = "What you eat ends up in your blood",
    S = {
      sex: ["scan", "This is you, half filled in by your blood report"],
      living_region: ["sea", "Where you live shapes your food and your days"],
      diet_preference: ["food", FOOD, "bowl"],
      food_groups: ["food", FOOD, "plate"],
      healthy_breakfast_frequency: ["food", FOOD, "egg"],
      fresh_fruit_frequency: ["food", FOOD, "leaf"],
      fresh_vegetable_frequency: ["food", FOOD, "bowl"],
      dessert_frequency: ["food", FOOD, "sweet"],
      baked_goods_frequency: ["food", FOOD, "plate"],
      butter_dish_frequency: ["food", FOOD, "oil"],
      red_meat_frequency: ["food", FOOD, "bowl"],
      caffeine_frequency: ["cup", "Caffeine can make your heart beat a little faster", "chai", { 0: 0, 1: 0.5, 2: 1 }],
      caffeine_type: ["cup", "Caffeine can make your heart beat a little faster", "chai"],
      iodized_salt_status: ["iodine", "Your thyroid uses iodine to make its hormones"],
      extra_salt_frequency: ["salt", "Your kidneys balance the salt you eat", "", { 0: 0.15, 1: 0.4, 2: 1 }],
      sitting_hours: ["sit", "Getting up now and then keeps blood moving in your legs", "chair", { 0: 0.1, 1: 0.5, 2: 1 }],
      physical_activity_frequency: ["move", "Your heart pumps faster when you move", "shoe", { 5: 0.15, 1: 0.5, 2: 0.8, 3: 1 }],
      sleeping_hours: ["sleep", "Your body repairs itself while you sleep", "moon"],
      alcohol_frequency: ["drink", "Your liver clears the alcohol you drink", "glass", { 0: 0, 1: 0, 2: 0.5, 3: 1 }],
      tobacco_frequency: ["smoke", "Smoke passes from your lungs into your blood", "smoke", { 0: 0, 1: 0, 2: 0.35, 3: 0.7, 4: 1 }],
      family_health_history: ["family", "Some health risks are shared in a family"],
      diagnosed_diseases: ["ill", "Each condition has its place in your body"],
      diagnosed_diseases_medications: ["ill", "Each condition has its place in your body"],
      menstrual_cycle_pattern: ["cycle", "Hormones guide your cycle through the month"],
      menstrual_cycle_physical_symptoms: ["spark", "Hormones can show on your skin and hair"],
      height: ["scan", "Your measurements complete the picture"],
      weight: ["scan", "Your measurements complete the picture"],
      waist: ["tape", "Your waist tells what weight alone cannot"],
      hip: ["tape", "Your waist tells what weight alone cannot"],
      body_fat: ["scan", "Your measurements complete the picture"],
      blood_pressure: ["cuff", "Blood pressure is the push of blood on your vessels"],
    };
  const ILLS = {
    0: [436, 664],
    1: [474, 470],
    2: [356, 592],
    3: [474, 470],
    4: [474, 470],
    5: [416, 300],
    8: [416, 860],
    6: [416, 110],
    7: [416, 110],
  };
  const AT = {
    food: [432, 650],
    cup: [474, 470],
    iodine: [416, 300],
    salt: [416, 716],
    sit: [325, 1040],
    move: [474, 470],
    sleep: [416, 110],
    drink: [356, 592],
    smoke: [416, 445],
    family: [474, 470],
    ill: [416, 600],
    cycle: [416, 860],
    spark: [416, 130],
    scan: [416, 650],
    tape: [416, 700],
    cuff: [200, 540],
    sea: [416, 1000],
  };
  const spot = (key, v) => (/^(family|diagnosed)/.test(key) && ILLS[v]) || AT[S[key]?.[0]] || AT.scan;

  // Blood vessels, in the figure's own coordinates. Leg vessels are marked, so sitting can slow them.
  const VS = [
    [
      [430, 470],
      [424, 600],
      [416, 760],
      [400, 880],
      [335, 1000],
      [322, 1300],
    ],
    [
      [430, 455],
      [320, 402],
      [215, 470],
      [172, 640],
      [112, 820],
      [70, 1010],
    ],
    [
      [430, 455],
      [402, 330],
      [392, 200],
      [408, 90],
    ],
  ].flatMap((l, i) => [
    [l, i === 0],
    [l.map(([a, c]) => [a < 416 || a > 430 ? 832 - a : a, c]), i === 0],
  ]);
  // Her arms hang closer to the body, so the vessels in them move too
  const ARM = VS.slice(2, 4).map(([l]) => l.map((p) => [...p])),
    HER = [
      [430, 462],
      [340, 412],
      [240, 478],
      [199, 640],
      [140, 822],
      [102, 1000],
    ];
  const along = (l, q) => {
    const z = Math.min(0.9999, q) * (l.length - 1),
      i = Math.floor(z),
      f = z - i;
    return [l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f];
  };
  const cells = Array.from({ length: 150 }, (_, i) => ({
    v: VS[i % 6],
    q: Math.random(),
    j: Math.random() * 14 - 7,
    r: 3.5 + Math.random() * 4,
  }));
  const lung = Array.from({ length: 150 }, (_, i) => {
    const a = Math.random() * TAU,
      r = Math.sqrt(Math.random()),
      s = i % 2 ? 1 : -1;
    return [s, r * Math.cos(a) * 54, r * Math.sin(a) * 96, Math.random()];
  });

  // How the figure bends: breath lifts and widens the chest, the pointer makes it lean, movement makes it bounce and twist
  const lift = (y) => -air * 9 * Math.max(0, Math.min(1, 1 - (y - 350) / 400)) - Math.abs(Math.sin(t * 5.5)) * 14 * mv,
    shift = (y) => (1 - y / 1400) * (Math.sin(t * 0.7) * 8 + px * 18) + mv * Math.sin(t * 5.5) * 11 * Math.cos(y / 260),
    wide = (y) => 1 + air * 0.035 * Math.exp(-(((y - 470) / 170) ** 2));
  const P = (a, c) => [OX + 416 + (a - 416) * wide(c) + shift(c), c + lift(c)];
  const glow = (a, c, r, col, o) => {
    if (o <= 0) return;
    const g = x.createRadialGradient(a, c, 0, a, c, r);
    g.addColorStop(0, `rgba(${col},${o})`);
    g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g;
    x.beginPath();
    x.arc(a, c, r, 0, TAU);
    x.fill();
  };
  const dot = (a, c, r, col, o) => {
    x.fillStyle = `rgba(${col},${Math.max(0, o)})`;
    x.beginPath();
    x.arc(a, c, r, 0, TAU);
    x.fill();
  };
  const ring = (a, c, r, col, o, w = 4) => {
    x.strokeStyle = `rgba(${col},${Math.max(0, o)})`;
    x.lineWidth = w;
    x.beginPath();
    x.arc(a, c, Math.max(0, r), 0, TAU);
    x.stroke();
  };
  const put = (n, a, c, s, o = 1) => {
    const i = ico(n);
    if (ok(i)) {
      x.globalAlpha = Math.max(0, o);
      x.drawImage(i, a - s / 2, c - s / 2, s, s);
      x.globalAlpha = 1;
    }
  };
  const run = (n, sp, f) => {
    for (let i = 0; i < n; i++) f((t * sp + i / n) % 1, i);
  };
  // From a hand beside the body, to the mouth, down the throat and on to an organ
  const gulp = (q, end) => {
    if (q < 0.45) {
      const u = q / 0.45,
        w = 1 - u;
      return [w * w * 760 + 2 * w * u * 640 + u * u * 416, w * w * 330 + 2 * w * u * 90 + u * u * 205];
    }
    const u = (q - 0.45) / 0.55;
    return u < 0.4 ? [416, 205 + (130 * u) / 0.4] : [416 + ((end[0] - 416) * (u - 0.4)) / 0.6, 335 + ((end[1] - 335) * (u - 0.4)) / 0.6];
  };

  const act = (name, en, I0, sc, key) => {
    const c = AT[name],
      [cx, cy] = P(...(c || AT.scan)),
      bob = Math.sin(t * 1.8) * 8;
    if (name === "food") {
      run(3, 0.2, (q, i) => {
        const p = P(...gulp(q, c));
        glow(...p, 70, AMBER, 0.35 * en);
        put(sc[2], ...p, q < 0.45 ? 96 - q * 90 : 52 - q * 18, en * Math.min(1, q * 8, (1 - q) * 5));
      });
      glow(cx, cy, 120, AMBER, (0.35 + 0.2 * Math.sin(t * 3)) * en);
      run(48, 0.32, (q, i) =>
        dot(cx + Math.cos(i * 2.4) * q * 210, cy + Math.sin(i * 2.4) * q * 330, 6 * (1 - q) + 2, i % 3 ? MINT : AMBER, (1 - q) * 0.9 * en),
      );
    }
    if (name === "cup" || name === "drink") {
      put(sc[2], OX + 765, 330 + bob, 130, en * (I0 ? 1 : 0.35));
      run(Math.round(34 * I0), 0.26, (q, i) => {
        const p = P(...gulp(q, c));
        dot(p[0] + Math.sin(i * 7) * 7, p[1], 6 + (i % 3) * 2, AMBER, en * Math.min(1, q * 8, (1 - q) * 6));
      });
      glow(cx, cy, 150, I0 ? AMBER : MINT, (0.3 + 0.3 * I0 * Math.abs(Math.sin(t * 2))) * en);
      if (I0) run(2, 0.5, (q) => ring(cx, cy, 60 + q * 110, AMBER, (1 - q) * 0.6 * I0 * en));
    }
    if (name === "iodine" || name === "salt") {
      const n = name === "salt" ? Math.round(44 * I0) : 22;
      run(n, 0.24, (q, i) => {
        const p = P(...gulp(q, c));
        x.save();
        x.translate(p[0] + Math.sin(i * 5) * 12, p[1] + Math.cos(i * 3) * 8);
        x.rotate(t * 2 + i);
        x.fillStyle = `rgba(${WHITE},${en * Math.min(1, q * 8, (1 - q) * 6)})`;
        x.fillRect(-6, -6, 12, 12);
        x.restore();
      });
      run(2, 0.45, (q) => ring(cx, cy, 50 + q * 110, MINT, (1 - q) * 0.7 * en));
      glow(cx, cy, 130, MINT, 0.35 * en);
    }
    if (name === "sit") {
      put("chair", OX + 765, 980 + bob, 130, en);
      for (const s of [325, 507]) {
        const p = P(s, 1010);
        glow(...p, 150, CORAL, 0.4 * I0 * en);
        run(10, 0.1, (q, i) => dot(p[0] + Math.sin(i * 4 + t) * 26, p[1] - 90 + q * 200, 9, CORAL, 0.5 * I0 * en));
      }
    }
    if (name === "move") {
      put("shoe", OX + 765, 980 - Math.abs(Math.sin(t * 5.5)) * 34, 130, en);
      run(3, 1.1, (q) => ring(cx, cy, 60 + q * 260, CORAL, (1 - q) * 0.45 * I0 * en, 5));
      run(16, 0.9, (q, i) => {
        const s = i % 2 ? 1 : -1,
          y = 260 + i * 58;
        x.strokeStyle = `rgba(${MINT},${(1 - q) * 0.55 * I0 * en})`;
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(W / 2 + s * (330 + q * 90), y);
        x.lineTo(W / 2 + s * (290 + q * 90), y);
        x.stroke();
      });
    }
    if (name === "sleep") {
      put("moon", OX + 735, 130 + bob, 150, en);
      glow(OX + 735, 130, 170, MINT, 0.25 * en);
      run(4, 0.16, (q) => ring(cx, cy, 70 + q * 230, MINT, (1 - q) * 0.6 * en, 3));
      run(44, 0.09, (q, i) =>
        dot(
          W / 2 + Math.sin(i * 12.9) * 330 + Math.sin(t + i) * 16,
          1180 - q * 1150,
          3 + (i % 3) * 2,
          i % 4 ? MINT : AMBER,
          Math.sin(q * Math.PI) * 0.85 * en,
        ),
      );
    }
    if (name === "smoke") {
      put("smoke", OX + 765, 330 + bob, 130, en * (I0 ? 1 : 0.35));
      run(Math.round(60 * I0), 0.16, (q, i) => {
        const e = [i % 2 ? 487 : 345, 390 + ((i * 37) % 130)],
          p = P(...gulp(q, e));
        dot(p[0] + Math.sin(i * 3 + t) * 16, p[1] + Math.cos(i * 5 + t) * 10, 9 + q * 24, GREY, 0.3 * en * Math.min(1, q * 6, (1 - q) * 4));
      });
      if (!I0) for (const l of [345, 487]) glow(...P(l, 445), 130, MINT, (0.25 + 0.3 * air) * en);
    }
    if (name === "family")
      for (const s of [100, 732]) {
        const a = P(s, 440),
          z = P(474, 470);
        run(22, 0.22, (q, i) => {
          const m = Math.sin(q * Math.PI) * 60,
            w = Math.sin(q * 13 + t * 2) * 16;
          for (const h of [1, -1])
            dot(a[0] + (z[0] - a[0]) * q, a[1] + (z[1] - a[1]) * q - m + w * h, 5, h > 0 ? MINT : AMBER, Math.sin(q * Math.PI) * en);
        });
        glow(...a, 90, MINT, 0.4 * en);
      }
    if (name === "ill" || name === "family") {
      const v = (val(key) || []).filter((z) => ILLS[z]),
        l = v.length ? v : name === "ill" ? [Object.keys(ILLS)[Math.floor(t / 1.1) % 9]] : [];
      l.forEach((z, i) => {
        const p = P(...ILLS[z]);
        glow(...p, 90, v.length ? CORAL : MINT, 0.55 * en);
        run(2, 0.6, (q) => ring(...p, 26 + q * 80, v.length ? CORAL : MINT, (1 - q) * 0.8 * en));
      });
    }
    if (name === "cycle") {
      glow(cx, cy, 150, CORAL, (0.35 + 0.15 * Math.sin(t * 2)) * en);
      const on = Math.floor(t * 4) % 28;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU + t * 0.25,
          d = Math.sin(a),
          n = (on - i + 28) % 28,
          h = Math.max(0, 1 - n / 9);
        dot(cx + Math.cos(a) * 250, cy + d * 78, 7 + d * 3 + h * 8, h ? CORAL : MINT, (0.45 + d * 0.3 + h * 0.4) * en);
      }
    }
    if (name === "spark") {
      glow(cx, cy, 170, AMBER, 0.3 * en);
      run(30, 0.4, (q, i) => {
        const a = i * 2.4,
          r = 105 + (i % 5) * 22,
          z = Math.sin(q * Math.PI) * 13,
          X = cx + Math.cos(a) * r,
          Y = cy + Math.sin(a) * r * 1.15;
        x.fillStyle = `rgba(${i % 2 ? WHITE : AMBER},${Math.sin(q * Math.PI) * en})`;
        x.beginPath();
        x.moveTo(X, Y - z);
        x.lineTo(X + z * 0.3, Y);
        x.lineTo(X, Y + z);
        x.lineTo(X - z * 0.3, Y);
        x.fill();
      });
    }
    if (name === "scan") {
      const y = 60 + (0.5 - 0.5 * Math.cos(t * 1.1)) * 1080,
        g = x.createLinearGradient(0, y - 90, 0, y);
      g.addColorStop(0, `rgba(${MINT},0)`);
      g.addColorStop(1, `rgba(${MINT},${0.35 * en})`);
      x.fillStyle = g;
      x.fillRect(60, y - 90, W - 120, 90);
      x.fillStyle = `rgba(${WHITE},${0.9 * en})`;
      x.fillRect(60, y, W - 120, 4);
      for (let i = 0; i < 28; i++) {
        const c2 = 60 + i * 40,
          h = Math.max(0, 1 - Math.abs(c2 - y) / 130);
        x.fillStyle = `rgba(${MINT},${(0.35 + 0.65 * h) * en})`;
        x.fillRect(24, c2, (i % 5 ? 18 : 34) + h * 26, 4);
      }
    }
    if (name === "tape")
      for (const f of [0, 1]) {
        x.strokeStyle = `rgba(${f ? AMBER : MINT},${(f ? 0.95 : 0.35) * en})`;
        x.lineWidth = 16;
        x.setLineDash([22, 6]);
        x.lineDashOffset = -t * 50;
        x.beginPath();
        x.ellipse(cx, cy + 20, 205, 52, 0, f ? 0 : Math.PI, f ? Math.PI : TAU);
        x.stroke();
        x.setLineDash([]);
      }
    if (name === "cuff") {
      const s = 0.5 + 0.5 * Math.sin(t * 1.6);
      x.save();
      x.translate(cx, cy);
      x.rotate(0.28);
      x.fillStyle = `rgba(${AMBER},${0.75 * en})`;
      x.beginPath();
      x.roundRect(-52 - s * 10, -60, 104 + s * 20, 120, 26);
      x.fill();
      x.restore();
      run(3, 0.6, (q) => ring(cx, cy, 70 + q * 130, CORAL, (1 - q) * 0.7 * en));
    }
    if (name === "sea")
      for (let j = 0; j < 5; j++) {
        x.beginPath();
        for (let a = 0; a <= W; a += 20) x.lineTo(a, 930 + j * 58 + Math.sin(a * 0.012 + t * (1.4 + j * 0.2) + j) * 24);
        x.strokeStyle = `rgba(${MINT},${(0.65 - j * 0.09) * en * Math.sin(((t * 0.3 + j * 0.2) % 1) * Math.PI) + 0.12 * en})`;
        x.lineWidth = 8 - j;
        x.stroke();
      }
  };

  const draw = (dt) => {
    const h = cv.clientHeight;
    if (!h || !ok(fig)) return;
    const D = Math.min(2, devicePixelRatio || 1),
      ch = Math.round(Math.min(1500, h * D));
    if (cv.height !== ch) {
      cv.height = b.height = ch;
      cv.width = b.width = Math.round((ch * W) / H);
    }
    k = ch / H;
    t += dt;
    kt += dt;
    if (kt > 6.5 && keys.length > 1) {
      idx = (idx + 1) % keys.length;
      kt = 0;
      say();
    }
    const key = keys[idx],
      sc = S[key] || S.sex,
      name = sc[0],
      v = val(key),
      I0 = sc[3] ? (sc[3][v] ?? 0.5) : 1,
      en = play ? Math.min(1, kt * 1.6) : 1,
      e = play ? Math.min(1, dt * 3) : 1;
    lv += (to - lv) * e;
    px += (tx - px) * e;
    mv += ((name === "move" ? I0 : 0) - mv) * e;
    bpm += ((name === "sleep" ? 46 : name === "move" ? 76 + 60 * I0 : name === "cup" ? 66 + 34 * I0 : 66) - bpm) * e;
    ph += (dt * bpm) / 60;
    br += dt * (name === "sleep" ? 0.9 : name === "move" ? 1.5 + 2.4 * I0 : 1.5);
    air = 0.5 + 0.5 * Math.sin(br);
    const f = ph % 1;
    beat = Math.exp(-(((f - 0.1) / 0.05) ** 2)) + 0.6 * Math.exp(-(((f - 0.32) / 0.06) ** 2));
    const want = { liver: name === "drink", kidney: name === "salt", thyroid: name === "iodine" };
    if (name === "ill" || name === "family")
      for (const z of val(key) || []) {
        if (z === "2") want.liver = 1;
        if (z === "5") want.thyroid = 1;
      }
    for (const o in want) shown[o] = (shown[o] || 0) + ((want[o] ? 1 : 0) - (shown[o] || 0)) * e;
    // The figure, row by row, then light that travels across its skin only
    const n = fig.naturalWidth / 832;
    bx.setTransform(1, 0, 0, 1, 0, 0);
    bx.globalCompositeOperation = "source-over";
    bx.clearRect(0, 0, b.width, b.height);
    for (let r = 0; r < ch; r += 4) {
      const Y = r / k,
        w = wide(Y);
      bx.drawImage(fig, 0, (Y - lift(Y)) * n, fig.naturalWidth, (4 / k) * n, (OX + 416 - 416 * w + shift(Y)) * k, r, 832 * w * k, 4);
    }
    bx.setTransform(k, 0, 0, k, 0, 0);
    bx.globalCompositeOperation = "source-atop";
    const wave = (p, r, col, o) => {
      const g = bx.createRadialGradient(...p, Math.max(0, r - 110), ...p, r + 30);
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(0.75, `rgba(${col},${o})`);
      g.addColorStop(1, `rgba(${col},0)`);
      bx.fillStyle = g;
      bx.fillRect(0, 0, W, H);
    };
    if (play) wave(P(474, 470), f * 950, CORAL, 0.42 * (1 - f));
    hits = hits.filter((z) => t - z.t < 1.3);
    hits.forEach((z) => {
      const q = (t - z.t) / 1.3;
      wave(P(...z.p), q * 1100, WHITE, 0.8 * (1 - q));
    });
    const yL = lv * H,
      wy = (a) => yL + Math.sin(a * 0.016 + t * 2.4) * 12 + Math.sin(a * 0.035 - t * 1.7) * 7;
    if (lv < 0.985) {
      const g = bx.createLinearGradient(0, yL - 70, 0, yL + 16);
      g.addColorStop(0, `rgba(${MINT},0)`);
      g.addColorStop(1, `rgba(${WHITE},.85)`);
      bx.fillStyle = g;
      bx.fillRect(0, yL - 70, W, 86);
    }
    x.setTransform(k, 0, 0, k, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, W, H);
    glow(W / 2, 520, 430, "63,208,192", 0.16 + 0.07 * air + 0.05 * beat);
    if (name === "family")
      for (const s of [-1, 1]) {
        x.globalAlpha = 0.34 * en;
        x.drawImage(fig, W / 2 + s * 285 - 270, 120 + Math.sin(t * 0.9 + s) * 8, 540, 844);
      }
    if (mv > 0.05)
      for (const s of [-1, 1]) {
        x.globalAlpha = 0.16 * mv;
        x.drawImage(b, s * (26 + 16 * Math.sin(t * 5.5)), 0, W, H);
      }
    x.globalAlpha = 0.26;
    x.drawImage(b, 0, 0, W, H);
    x.save();
    x.beginPath();
    x.moveTo(0, -20);
    for (let a = 0; a <= W; a += 20) x.lineTo(a, lv > 0.985 ? H : wy(a));
    x.lineTo(W, -20);
    x.closePath();
    x.clip();
    x.globalAlpha = name === "sleep" ? 1 - 0.45 * en + 0.15 * air : 1;
    x.drawImage(b, 0, 0, W, H);
    x.restore();
    x.globalAlpha = 1;
    // Lungs, vessels, blood cells and organs
    x.globalCompositeOperation = "lighter";
    const la = name === "smoke" ? 0.75 : 0.28;
    for (const [s, a, c, r] of lung) {
      const p = P(416 + s * 71 + a * (0.86 + 0.2 * air), 445 + c * (0.9 + 0.14 * air));
      dot(...p, 2.5 + r * 2.5, MINT, la * (0.35 + 0.65 * air) * (0.4 + 0.6 * r));
    }
    for (const [l] of VS) {
      x.beginPath();
      l.forEach((p, i) => x[i ? "lineTo" : "moveTo"](...P(...p)));
      x.strokeStyle = `rgba(${CORAL},${0.1 + 0.1 * beat})`;
      x.lineWidth = 9 + 4 * beat;
      x.lineJoin = x.lineCap = "round";
      x.stroke();
    }
    x.globalCompositeOperation = "source-over";
    for (const c of cells) {
      c.q = (c.q + ((dt * bpm) / 66) * (0.07 + 0.3 * beat) * (name === "sit" && c.v[1] ? 1 - 0.85 * I0 : 1)) % 1;
      const p = along(c.v[0], c.q),
        z = P(p[0] + c.j, p[1]);
      dot(...z, c.r, CORAL, Math.min(0.95, c.q * 9, (1 - c.q) * 6) * (p[1] < yL ? 1 : 0.5));
    }
    for (const o in ORG) {
      const a = shown[o] || 0;
      if (a < 0.02 || !ok(org[o])) continue;
      const [ox, oy, s0] = ORG[o],
        p = P(ox, oy),
        s = s0 * (o === "heart" ? 1 + 0.17 * beat : 1 + 0.04 * Math.sin(t * 3));
      glow(...p, s * 0.8, o === "heart" ? CORAL : MINT, 0.4 * a + (o === "heart" ? 0.3 * beat : 0));
      x.globalAlpha = a;
      x.drawImage(org[o], p[0] - s / 2, p[1] - s / 2, s, s);
      x.globalAlpha = 1;
    }
    act(name, en, I0, sc, key);
    hits.forEach((z) => {
      const q = (t - z.t) / 1.3,
        p = P(...z.p);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU,
          r = 30 + 190 * Math.sqrt(q);
        dot(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, 7 * (1 - q), i % 2 ? WHITE : CORAL, 1 - q);
      }
    });
  };
  const say = () => cap((S[keys[idx]] || S.sex)[1]);
  const loop = (now) => {
    raf = 0;
    if (!play || !seen || document.hidden || !cv.clientHeight) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
    raf = frame(loop);
  };
  const kick = () => {
      if (play && seen && !raf) {
        last = performance.now();
        raf = frame(loop);
      }
    },
    once = () => (play ? kick() : draw(0));
  keep(
    new IntersectionObserver((e) => {
      seen = e.at(-1).isIntersecting;
      if (seen) once();
    }),
  ).observe(cv);
  keep(new ResizeObserver(once)).observe(cv);
  document.addEventListener("visibilitychange", kick, { signal: life.signal });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") tx = (e.clientX / innerWidth) * 2 - 1;
    },
    { signal: life.signal },
  );
  const fit = () => {
    const r = cv.getBoundingClientRect(),
      s = Math.min(r.width / W, r.height / H);
    return [r.left + (r.width - W * s) / 2, r.top + (r.height - H * s) / 2, s];
  };
  const hit = (p) => {
    if (play) hits.push({ p, t });
  };
  cv.addEventListener(
    "pointerdown",
    (e) => {
      const [l, u, s] = fit();
      hit([(e.clientX - l) / s - OX, (e.clientY - u) / s]);
    },
    { signal: life.signal },
  );
  return {
    body(her) {
      fig = her ? (WOMAN ||= pic(assets + "/img/figure-f.webp")) : MAN;
      VS.slice(2, 4).forEach(([l], s) =>
        l.forEach((p, i) => {
          [p[0], p[1]] = her ? [s && i ? 832 - HER[i][0] : HER[i][0], HER[i][1]] : ARM[s][i];
        }),
      );
      once();
    },
    screen(l, level) {
      l = l.filter((z) => S[z]);
      to = level;
      if (l.join() !== keys.join()) {
        const now = keys[idx],
          same = l.includes(now) && l.some((z) => keys.includes(z));
        keys = l;
        idx = same ? l.indexOf(now) : 0;
        if (!same) kt = 0;
        say();
      }
      once();
    },
    pick(key) {
      const i = keys.indexOf(key);
      if (i < 0) return;
      if (i !== idx) kt = 0;
      else kt = Math.min(kt, 1);
      idx = i;
      say();
      once();
    },
    at(key, v) {
      const [l, u, s] = fit(),
        p = P(...spot(key, v));
      return [l + p[0] * s, u + p[1] * s];
    },
    hit: (key, v) => hit(spot(key, v)),
    toggle() {
      play = !play;
      once();
      return play;
    },
    get on() {
      return play;
    },
  };
};
