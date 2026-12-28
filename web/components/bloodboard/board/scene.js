import { C } from "./data";
import { X } from "./words";
import { frame, life } from "./life";

// The living body: one set of points that flows between shapes (drop, body, red cells, artery, sugar, bone).
// Plain WebGL, no library. Scene.go(name, option) changes the shape. Everything is an illustration, not a scan.
export const makeScene = (root, assets) => {
  const cv = root.querySelector("#gl"),
    glow = root.querySelector("#glow"),
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let gl = null;
  try {
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  } catch {}
  const small = Math.min(innerWidth, innerHeight) < 600,
    N = small ? 26000 : 52000;
  const C = {
    mint: [0.56, 0.83, 0.8],
    teal: [0.16, 0.62, 0.58],
    deep: [0.06, 0.34, 0.33],
    red: [0.95, 0.12, 0.24],
    coral: [1, 0.3, 0.4],
    amber: [1, 0.66, 0.24],
    pale: [0.95, 0.55, 0.55],
    white: [0.9, 1, 0.98],
    bone: [0.85, 0.93, 0.88],
  };
  let seed = 11;
  const rnd = () => {
      let t = (seed = (seed + 0x6d2b79f5) | 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    rr = (a, b) => a + (b - a) * rnd(),
    TAU = Math.PI * 2;
  let pts = null,
    bodyN = 0;

  // A shape is positions (x, y, z, w) and colours (r, g, b, size). w > 0 flows along x; w < 0 carries a travelling pulse.
  const make = (f) => {
    const p = new Float32Array(N * 4),
      c = new Float32Array(N * 4);
    f((i, x, y, z, w, col, k, s) => {
      const j = i * 4;
      p[j] = x;
      p[j + 1] = y;
      p[j + 2] = z;
      p[j + 3] = w;
      c[j] = col[0] * k;
      c[j + 1] = col[1] * k;
      c[j + 2] = col[2] * k;
      c[j + 3] = s;
    });
    return { p, c };
  };
  const dust = (put, i, k = 0.16) => put(i, rr(-3.6, 3.6), rr(-2.3, 2.3), rr(-2, 1.4), 0, C.teal, k * rnd(), rr(1, 2.4));
  const ball = () => {
    let x, y, z, d;
    do {
      x = rr(-1, 1);
      y = rr(-1, 1);
      z = rr(-1, 1);
      d = x * x + y * y + z * z;
    } while (d > 1);
    return [x, y, z];
  };
  const spin = (v, a, b) => {
    const [x, y, z] = v,
      y1 = y * Math.cos(a) - z * Math.sin(a),
      z1 = y * Math.sin(a) + z * Math.cos(a);
    return [x * Math.cos(b) + z1 * Math.sin(b), y1, -x * Math.sin(b) + z1 * Math.cos(b)];
  };

  const drop = () =>
    make((put) => {
      for (let i = 0; i < N; i++) {
        if (i > N * 0.86) {
          dust(put, i);
          continue;
        }
        const u = rnd(),
          a = rnd() * TAU,
          t = Math.acos(1 - 2 * u),
          sh = rnd() < 0.72 ? 1 : Math.cbrt(rnd()),
          r = Math.sin(t) * (t < 1.57 ? Math.pow(Math.sin(t / 2) * 1.414, 1.7) : 1) * 1.12,
          y = Math.cos(t) * (t < 1.57 ? 1.75 : 1.12) - 0.3,
          hl = Math.max(0, Math.cos(a - 2.3)) ** 2 * Math.sin(t);
        put(
          i,
          r * Math.cos(a) * sh,
          y * (sh * 0.3 + 0.7),
          r * Math.sin(a) * sh,
          0,
          rnd() < hl * 0.55 ? C.pale : C.red,
          0.36 + 0.3 * hl + 0.26 * rnd(),
          rr(1.8, 3.4),
        );
      }
    });

  // Body: surface points, blood vessels and organs. opt.fill (0 to 1) is how much of the unseen half has arrived.
  const U = (x, y) => [(x - 416) / 500, (974 - y) / 500];
  const V = [
    [
      [430, 470],
      [424, 600],
      [416, 760],
      [416, 880],
      [335, 1000],
      [322, 1300],
      [318, 1600],
      [318, 1870],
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
  ].flatMap((l) => [l, l.map(([x, y]) => [x < 416 || x > 430 ? 832 - x : x, y])]);
  const organs = {
    thyroid: [
      [396, 296, 0.05, 0.075, 0.04, 0.16],
      [438, 296, 0.05, 0.075, 0.04, 0.16],
    ],
    heart: [[466, 470, 0.15, 0.17, 0.12, 0.08]],
    liver: [[356, 592, 0.23, 0.12, 0.13, 0.08]],
    sugar: [[436, 664, 0.2, 0.045, 0.05, 0.06]],
    kidney: [
      [338, 716, 0.065, 0.12, 0.06, -0.1],
      [494, 716, 0.065, 0.12, 0.06, -0.1],
    ],
  };
  const OFF = { heart: 1, sugar: 1 };
  const body = (o = {}) =>
    make((put) => {
      const f = o.fill ?? 1,
        nb = Math.min(bodyN, Math.floor(N * 0.78)),
        nv = Math.floor(N * 0.1),
        no = Math.floor(N * 0.07),
        step = bodyN / nb;
      const lost = (x, y) => f < 1 && x > 0.01 && (y + 1.95) / 3.9 > f - 0.03 + 0.06 * rnd();
      const out = (i, x, y, z) => {
        const k = rnd();
        put(i, x + 0.15 + k * k * 1.7, y + rr(-0.35, 0.35), z + rr(-0.5, 0.5), 0, C.teal, 0.1 + 0.1 * rnd(), rr(1, 2.2));
      };
      let i = 0;
      for (; i < nb; i++) {
        const j = Math.floor(i * step) * 4,
          x = pts[j],
          y = pts[j + 1],
          z = pts[j + 2],
          b = pts[j + 3];
        if (lost(x, y)) {
          out(i, x, y, z);
          continue;
        }
        put(i, x, y, z, 0, b > 0.62 ? C.mint : b > 0.34 ? C.teal : C.deep, (o.full ? 0.62 : 0.5) + b * 0.8, 1.7 + b * 1.6);
      }
      for (let e = i + nv; i < e; i++) {
        const l = V[i % V.length],
          q = rnd() * (l.length - 1),
          a = Math.floor(q),
          t = q - a,
          A = U(...l[a]),
          B = U(...l[a + 1]),
          x = A[0] + (B[0] - A[0]) * t + rr(-0.012, 0.012),
          y = A[1] + (B[1] - A[1]) * t + rr(-0.012, 0.012);
        if (lost(x, y)) {
          out(i, x, y, 0);
          continue;
        }
        put(i, x, y, rr(-0.02, 0.03), -(q / l.length + 0.01), C.coral, 0.5, rr(1.3, 2.4));
      }
      const L = Object.entries(organs).flatMap(([k, a]) => a.map((b) => [k, ...b]));
      for (let e = i + no; i < e; i++) {
        const [k, ox, oy, a, b, c, oz] = L[i % L.length],
          v = ball(),
          O = U(ox, oy),
          x = O[0] + v[0] * a,
          y = O[1] + v[1] * b + (k === "liver" ? v[0] * 0.05 : 0);
        if (lost(O[0], O[1])) {
          out(i, x, y, oz);
          continue;
        }
        put(i, x, y, oz + v[2] * c, k === "heart" ? -0.01 : 0, OFF[k] && !o.full ? C.coral : C.mint, 0.42, rr(1.4, 2.4));
      }
      for (; i < N; i++) dust(put, i);
    });

  // Red cells: discs with a dip. today: smaller and paler. goal: fuller and deeper red.
  const cells = (o) => {
    seed = 77;
    const K = 26,
      L = Array.from({ length: K }, (_, i) => ({
        x: ((i * 0.618) % 1) * 5 - 2.5,
        y: rr(-1.5, 1.5),
        z: rr(-1.5, 1.1),
        a: rr(0, 3.1),
        b: rr(0, 6.2),
        r: rr(0.36, 0.5),
      }));
    L[0] = { x: 0, y: 0.1, z: 1.2, a: 1.05, b: 0.5, r: 0.74 };
    return make((put) => {
      const n = Math.floor(N * 0.9);
      for (let i = 0; i < n; i++) {
        seed = i * 7919 + 77;
        const q = i < n * 0.17 ? L[0] : L[1 + (i % (K - 1))],
          t = Math.sqrt(rnd()),
          a = rnd() * TAU,
          R = q.r * (o.goal ? 1 : 0.8),
          h = Math.sqrt(1 - t * t) * (0.2 + 2 * t * t - 1.12 * t ** 4) * 0.5,
          s = spin([t * Math.cos(a) * R, (rnd() < 0.5 ? -1 : 1) * h * R, t * Math.sin(a) * R], q.a, q.b),
          rim = t ** 3;
        put(
          i,
          q.x + s[0],
          q.y + s[1],
          q.z + s[2],
          0,
          o.goal ? C.red : rim > 0.5 ? C.pale : C.coral,
          o.goal ? 0.42 + rim * 0.5 : 0.2 + rim * 0.4,
          rr(1.8, 3),
        );
      }
      for (let i = n; i < N; i++) put(i, rr(-2.8, 2.8), rr(-1.7, 1.7), rr(-1.4, 1), rr(0.12, 0.3), C.amber, 0.18, rr(1.2, 2.4));
    });
  };

  // Artery: an open tube. today: fat gathers on the wall. goal: a wider, clearer channel.
  const artery = (o) =>
    make((put) => {
      const nw = Math.floor(N * 0.5),
        nf = Math.floor(N * 0.2),
        g = o.goal ? 0.2 : 1,
        B = (x) => Math.exp(-x * x * 1.7),
        A0 = 2.75,
        A1 = 6.0;
      for (let i = 0; i < nw; i++) {
        seed = i * 7919;
        const e = i % 6,
          x = rr(-2.9, 2.9),
          rib = Math.abs(Math.sin(x * 7)) ** 14,
          cut = e === 0,
          a = cut ? (rnd() < 0.5 ? A0 : A1) + rr(-0.012, 0.012) : rr(A0, A1),
          r = (cut ? rr(1.12, 1.27) : e < 3 ? 1.27 : 1.12) + rr(-0.012, 0.012);
        put(
          i,
          x,
          r * Math.sin(a),
          -r * Math.cos(a) * 0.9 - 0.25,
          0,
          cut ? C.mint : C.teal,
          cut ? 0.5 : 0.3 + 0.5 * rib + 0.12 * rnd(),
          rr(1.7, 2.8),
        );
      }
      for (let i = nw; i < nw + nf; i++) {
        seed = i * 7919;
        const x = (rnd() + rnd() + rnd() - 1.5) * 1.5,
          q = rr(-1, 1),
          a = Math.PI * 1.5 + q * 1.25,
          d = B(x) * 0.8 * g * (1 - q * q),
          r = 1.1 - d * Math.sqrt(rnd());
        put(i, x, r * Math.sin(a), -r * Math.cos(a) * 0.9 - 0.25, 0, C.amber, 0.5, rr(2, 3.6));
      }
      for (let i = nw + nf; i < N; i++) {
        seed = i * 7919;
        const a = rnd() * TAU,
          r = Math.sqrt(rnd()) * 0.7,
          fat = rnd() < (o.goal ? 0.05 : 0.2);
        put(
          i,
          rr(-2.8, 2.8),
          r * Math.sin(a) + 0.16,
          r * Math.cos(a) - 0.1,
          rr(0.5, 1.1),
          fat ? C.amber : C.red,
          fat ? 0.75 : 0.6,
          fat ? rr(3, 5) : rr(2, 3.6),
        );
      }
    });

  // Sugar: small cubes in a stream. goal: fewer of them.
  const sugar = (o) => {
    seed = 41;
    const K = 30,
      keep = o.goal ? 11 : K,
      L = Array.from({ length: K }, (_, i) => ({
        x: ((i * 0.618) % 1) * 5 - 2.5,
        y: rr(-1.4, 1.4),
        z: rr(-1.4, 1.1),
        a: rr(0, 3),
        b: rr(0, 6),
        r: rr(0.15, 0.27),
      }));
    L[0] = { x: -0.1, y: 0.15, z: 1, a: 0.6, b: 0.75, r: 0.5 };
    return make((put) => {
      const n = Math.floor(N * 0.62);
      for (let i = 0; i < n; i++) {
        seed = i * 7919 + 41;
        const k = i < n * 0.16 ? 0 : 1 + (i % (K - 1)),
          q = L[k];
        if (k >= keep) {
          put(i, rr(-2.8, 2.8), rr(-1.8, 1.8), rr(-1.4, 1), rr(0.3, 0.7), C.red, 0.24, rr(1.2, 2.2));
          continue;
        }
        const e = rnd() < 0.5,
          v = [rr(-1, 1), rr(-1, 1), rr(-1, 1)],
          ax = Math.floor(rnd() * 3);
        v[ax] = rnd() < 0.5 ? -1 : 1;
        if (e) v[(ax + 1) % 3] = rnd() < 0.5 ? -1 : 1;
        const s = spin(
          v.map((t) => t * q.r),
          q.a,
          q.b,
        );
        put(i, q.x + s[0], q.y + s[1], q.z + s[2], 0, C.white, e ? 0.62 : 0.2, rr(1.6, 2.7));
      }
      for (let i = n; i < N; i++) put(i, rr(-2.8, 2.8), rr(-1.7, 1.7), rr(-1.4, 1), rr(0.4, 1), C.red, 0.6, rr(1.9, 3.4));
    });
  };

  // Bone: a long bone with an open, honeycomb inside. goal: a denser honeycomb.
  const bone = (o) => {
    seed = 5;
    return make((put) => {
      const n = Math.floor(N * 0.92),
        G = (x, y, z) => Math.sin(x) * Math.cos(y) + Math.sin(y) * Math.cos(z) + Math.sin(z) * Math.cos(x),
        R = (y) => 0.3 + 0.34 * Math.exp(-((Math.abs(y) - 1.62) ** 2) * 9);
      let i = 0,
        guard = 0;
      while (i < n && guard++ < N * 60) {
        const y = rr(-1.95, 1.95),
          v = ball(),
          knob = Math.abs(y) > 1.35 ? 0.26 * (rnd() < 0.5 ? 1 : -1) : 0,
          keep = rnd(),
          warm = rnd() < 0.25,
          sz = rr(1.6, 2.8),
          cap = Math.abs(y) > 1.62 ? Math.sqrt(Math.max(0, 1 - ((Math.abs(y) - 1.62) / 0.34) ** 2)) : 1,
          r = R(y) * cap,
          d = Math.hypot(v[0], v[2]),
          shell = d > 0.9;
        if (d > 1) continue;
        const g = shell ? 0 : Math.abs(G(v[0] * r * 13, y * 13, v[2] * r * 13));
        if (g > 0.42 || (shell && keep > 0.5)) continue;
        const thin = shell ? keep > 0.22 : g > 0.13;
        put(
          i++,
          v[0] * r + knob * cap,
          y,
          v[2] * r,
          0,
          o.goal && warm ? C.amber : shell ? C.mint : C.bone,
          o.goal ? 0.56 : thin ? 0.035 : 0.46,
          sz,
        );
      }
      for (; i < N; i++) dust(put, i, 0.3);
    });
  };

  // Threads: four topics joined by the habits and results they share. opt.link picks the thread that glows.
  const NODE = { iron: [-1.05, 0.95, 0.1], sugar: [1.1, 0.8, 0], lipid: [1, -0.95, 0.2], vitd: [-1.05, -1, 0] },
    LINK = [
      [["iron", "sugar"]],
      [["sugar", "lipid"]],
      [
        ["sugar", "lipid"],
        ["lipid", "vitd"],
        ["vitd", "sugar"],
      ],
    ];
  const web = (o) => {
    seed = 9;
    const K = Object.keys(NODE),
      sq = [
        ["iron", "sugar"],
        ["sugar", "lipid"],
        ["lipid", "vitd"],
        ["vitd", "iron"],
      ],
      pr2 = (o.pairs || []).filter((z) => !sq.some((q) => q.slice().sort().join() === z.slice().sort().join())),
      all = [...sq.map((q) => (o.pairs || []).find((z) => q.slice().sort().join() === z.slice().sort().join()) || q), ...pr2],
      lit = o.pairs || LINK[0],
      isLit = (l) => lit.some((z) => z.join() === l.join());
    return make((put) => {
      const n = Math.floor(N * 0.5),
        m = Math.floor(N * 0.4),
        col = { iron: C.red, sugar: C.white, lipid: C.amber, vitd: C.mint };
      for (let i = 0; i < n; i++) {
        const k = K[i % 4],
          q = NODE[k],
          v = ball(),
          d = Math.hypot(...v),
          sh = i % 5 ? 1 / d : 1,
          on = lit.flat().includes(k),
          R = on ? 0.44 : 0.34;
        put(
          i,
          q[0] + v[0] * sh * R,
          q[1] + v[1] * sh * R,
          q[2] + v[2] * sh * R,
          0,
          col[k],
          (on ? 0.6 : 0.2) * (0.6 + 0.4 * rnd()),
          rr(1.6, 2.8),
        );
      }
      const pick = [...lit, ...lit, ...all.filter((l) => !isLit(l))];
      for (let i = n; i < n + m; i++) {
        const l = pick[i % pick.length],
          on = isLit(l),
          A = NODE[l[0]],
          B = NODE[l[1]],
          t = rnd(),
          b = Math.sin(t * Math.PI),
          th = on ? 0.05 : 0.02,
          tw = t * 14 + (i % 3) * 2.1;
        put(
          i,
          A[0] + (B[0] - A[0]) * t + b * Math.cos(tw) * 0.1 + rr(-th, th),
          A[1] + (B[1] - A[1]) * t + b * 0.16 + rr(-th, th),
          A[2] + (B[2] - A[2]) * t + b * (0.5 + Math.sin(tw) * 0.1),
          on ? -(t + 0.01) : 0,
          on ? C.coral : C.teal,
          on ? 0.8 : 0.22,
          on ? rr(1.8, 3.2) : rr(1.2, 1.8),
        );
      }
      for (let i = n + m; i < N; i++) dust(put, i);
    });
  };

  const shapes = { drop, body, cells, artery, sugar, bone, web };
  const VIEW = {
      drop: [7.6, 0, 0.05],
      body: [7.9, 0, 0],
      cells: [6, 0.2, 0.12],
      artery: [6.4, 0.3, 0.22],
      sugar: [6.2, 0.2, 0.1],
      bone: [8, 0.35, 0],
      web: [7, 0, 0],
    },
    PH = { drop: 13, body: 17, cells: 9.5, artery: 9.5, sugar: 10, bone: 17, web: 12.5 };

  // ---------- drawing ----------
  let pr,
    u = {},
    buf = {},
    cur = null,
    name = "",
    key = "",
    mix = 1,
    t0 = 0,
    raf = 0,
    on = false,
    ready = false,
    want = null,
    clock = 0,
    before = 0;
  const cam = { d: 6.6, x: 0, y: 0, yaw: 0, tilt: 0, pinch: 0, op: 1 },
    to = { ...cam },
    ptr = { x: 9, y: 9 },
    drag = { yaw: 0, v: 0 };
  const VS = `attribute vec4 a,b,c,e;attribute float s;uniform float m,T,W,P,J,A,D,Y,K,Z,O;uniform vec2 S,H;varying vec4 v;
  vec3 fl(vec4 p){vec3 q=p.xyz;if(p.w>0.){q.x=mod(q.x+T*p.w+2.8,5.6)-2.8;q.yz*=1.-P*exp(-q.x*q.x*1.7);}return q;}
  void main(){float t=clamp(m*1.7-s*.7,0.,1.);t=t*t*(3.-2.*t);vec3 p=mix(fl(a),fl(b),t);float k=sin(t*3.1416);
  float n=s*40.;p+=k*J*vec3(sin(n+p.y*2.),cos(n*1.7+p.x*2.),sin(n*2.3+p.y));p+=.012*vec3(sin(T*.8+n),cos(T*.7+n*2.),sin(T*.6+n*3.));
  vec4 col=mix(c,e,t);float w=mix(a.w,b.w,t);if(b.w<0.)col.rgb*=.45+2.2*pow(1.-fract(T*.45+b.w),9.);
  float edge=b.w>0.?smoothstep(2.8,2.1,abs(p.x)):1.;float cy=cos(Y),sy=sin(Y);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);float ck=cos(K),sk=sin(K);p=vec3(p.x,p.y*ck-p.z*sk,p.y*sk+p.z*ck);
  float d=D-p.z;vec2 q=p.xy*3.17/d;q.x/=A;vec2 o=q+S;vec2 g=(o-H)*vec2(A,1.);float h=exp(-dot(g,g)*60.);o+=normalize(g+.0001)*h*.014/vec2(A,1.);
  gl_Position=vec4(o,0.,1.);gl_PointSize=col.a*Z*6.2/d*pow(D/6.6,.55)*(1.+h*.6);float f=smoothstep(D+2.2,D-1.6,d);v=vec4(col.rgb*edge*(.35+.95*f)*(1.+h)*O,1.);}`;
  const FS = `precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,d);gl_FragColor=vec4(v.rgb*a,0.);}`;
  const init = () => {
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
      return o;
    };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    for (const k of "mTWPJADYKZOSH") u[k] = gl.getUniformLocation(pr, k);
    for (const k of ["a", "b", "c", "e", "s"]) {
      buf[k] = gl.createBuffer();
      const l = gl.getAttribLocation(pr, k);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf[k]);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, k === "s" ? 1 : 4, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.s);
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, rnd), gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.disable(gl.DEPTH_TEST);
  };
  const up = (k, d) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf[k]);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  };
  // Dragging: a = today, b = goal, and the finger decides how far along the points are.
  const pairs = {};
  let scr = null,
    aim = 0;
  const scrub = (n, k) => {
    aim = k;
    if (!ready || !on) return;
    if (!scr || scr.n !== n) {
      scr = pairs[n] ||= { n, a: shapes[n]({}), b: shapes[n]({ goal: true }) };
      up("a", scr.a.p);
      up("c", scr.a.c);
      up("b", scr.b.p);
      up("e", scr.b.c);
      mix = 0;
    }
    if (n === "artery") to.pinch = 0.5 - 0.38 * k;
    if (calm) kick();
  };
  const load = (q) => {
    if (scr) {
      cur = mix > 0.5 ? scr.b : scr.a;
      scr = null;
      key = "";
    }
    const same = JSON.stringify(q);
    if (same === key) return;
    key = same;
    name = q[0];
    const n = shapes[q[0]](q[1] || {}),
      o = cur || n;
    up("a", o.p);
    up("c", o.c);
    up("b", n.p);
    up("e", n.c);
    cur = n;
    mix = calm ? 1 : 0;
    to.pinch = q[0] === "artery" ? (q[1]?.goal ? 0.12 : 0.5) : 0;
  };
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, small ? 2 : 1.6),
      w = Math.round(cv.clientWidth * r),
      h = Math.round(cv.clientHeight * r);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
    }
    return r;
  };
  const listeners = [];
  const frame = (now) => {
    raf = 0;
    if (!on || document.hidden) return;
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    if (!calm) clock += dt;
    mix = scr ? mix + (aim - mix) * (calm ? 1 : 1 - Math.exp(-dt * 9)) : Math.min(1, mix + dt / 1.7);
    const k = calm ? 1 : 1 - Math.exp(-dt * 3.2);
    for (const z in to) cam[z] += (to[z] - cam[z]) * k;
    drag.yaw += drag.v;
    drag.v *= 0.93;
    const r = size(),
      A = cv.width / cv.height,
      yaw = cam.yaw + drag.yaw + (calm ? 0 : Math.sin(clock * 0.32) * (name === "body" ? 0.42 : 0.2));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.m, mix);
    gl.uniform1f(u.T, clock);
    gl.uniform1f(u.J, scr ? 0.03 : 0.42);
    gl.uniform1f(u.P, cam.pinch);
    gl.uniform1f(u.A, A);
    gl.uniform1f(u.D, cam.d);
    gl.uniform1f(u.Y, yaw);
    gl.uniform1f(u.K, cam.tilt);
    gl.uniform1f(u.Z, r);
    gl.uniform1f(u.O, cam.op);
    gl.uniform2f(u.S, cam.x, cam.y);
    gl.uniform2f(u.H, ptr.x, ptr.y);
    gl.drawArrays(gl.POINTS, 0, N);
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw);
    listeners.forEach((f) =>
      f(
        (x, y, z) => {
          const X = x * cy + z * sy,
            Z = -x * sy + z * cy,
            d = cam.d - Z;
          return [(((X * 3.17) / d / A + cam.x + 1) / 2) * cv.clientWidth, ((1 - ((y * 3.17) / d + cam.y)) / 2) * cv.clientHeight];
        },
        name,
        mix,
      ),
    );
    if (calm && (scr || mix >= 1) && Math.abs(to.x - cam.x) < 0.001) return;
    raf = frame(frame);
  };
  const kick = () => {
    if (on && ready && !raf) raf = frame(frame);
  };
  // Phones: fit the shape into the free space above the text. [height, width] of each shape in scene units.
  const SPAN = { drop: [3.6, 3], body: [4.3, 2], cells: [3, 3], artery: [2.9, 2], sugar: [2.9, 2.8], bone: [4.2, 2], web: [4.3, 3.3] };
  const place = () => {
    const w = innerWidth > 860,
      v = VIEW[name] || VIEW.body,
      l = place.at;
    to.d = w ? v[0] * Math.max(1, 1.15 / ((innerWidth / innerHeight) * 0.75)) : l === "back" ? 9 : l === "low" ? 13 : PH[name] || 14;
    to.yaw = v[1];
    to.tilt = v[2];
    to.x = w ? (l === "mid" ? 0 : 0.4) : 0;
    to.y = w ? -0.07 : l === "low" ? -0.72 : l === "back" ? -0.05 : ({ body: 0.4, bone: 0.4, drop: 0.3, web: 0.36 }[name] ?? 0.42);
    if (!w && place.box && l === "side" && SPAN[name]) {
      const [t, b] = place.box,
        H = innerHeight,
        W = innerWidth,
        q = SPAN[name];
      to.d = ((3.17 * H) / 2) * Math.max(q[0] / (b - t), q[1] / (W - 40));
      to.y = 1 - (t + b) / H;
    }
  };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        ptr.x = (e.clientX / innerWidth) * 2 - 1;
        ptr.y = 1 - (e.clientY / innerHeight) * 2;
      }
      if (drag.on != null) {
        const d = (e.clientX - drag.on) * 0.006;
        drag.on = e.clientX;
        drag.v = calm ? 0 : d;
        if (calm) {
          drag.yaw += d;
          kick();
        }
      }
    },
    { signal: life.signal },
  );
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (on && !e.target.closest("button,a,input,label,nav")) drag.on = e.clientX;
    },
    { signal: life.signal },
  );
  for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, () => (drag.on = null), { signal: life.signal });
  window.addEventListener(
    "resize",
    () => {
      place();
      kick();
    },
    { signal: life.signal },
  );
  document.addEventListener("visibilitychange", kick, { signal: life.signal });
  const start = async () => {
    if (!gl) return root.classList.add("nogl");
    try {
      const b = atob((await (await fetch(assets + "/body-points.json")).json()).join("")),
        a = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      const q = new Int16Array(a.buffer);
      pts = Float32Array.from(q, (v) => v / 10000);
      bodyN = pts.length / 4;
      init();
      ready = true;
      if (want) {
        load(want);
        place();
        Object.assign(cam, to);
      }
      kick();
    } catch (e) {
      console.warn("Body view unavailable", e);
      root.classList.add("nogl");
    }
  };
  start();
  return {
    go(n, o, at = "side", box = null) {
      place.box = box;
      want = [n, o];
      const jump = !on;
      on = true;
      cv.hidden = glow.hidden = false;
      to.op = innerWidth > 860 ? 1 : at === "back" ? 0.22 : at === "low" ? 0.5 : 1;
      place.at = at;
      if (ready) {
        load(want);
        place();
        if (jump) Object.assign(cam, to);
        before = performance.now();
        kick();
      }
    },
    stop() {
      on = false;
      cv.hidden = glow.hidden = true;
    },
    onFrame: (f) => listeners.push(f),
    at: U,
    scrub,
    nodes: NODE,
  };
};
