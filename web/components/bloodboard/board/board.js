import { build, SYSTEMS, NAME_RX } from "./report";
import { REPORTS, C, TESTS } from "./data";
import { X, XU } from "./words";
import { T, LEAD, PART, SPOTS, CARD, NEED, ORBIT, I, FORM, icon, has, NINE } from "./more";
import { deepOf, RED, HOW, CAP, DD, PIC } from "./deep";
import { TIPS, HEAD } from "./tips";
import { Living } from "./living";
import { Flow } from "./flow";
import { makeScene } from "./scene";
import { keep, life, frame, later } from "./life";
import { begin } from "./life";

/** Start BloodBoard inside an element. Returns a function that stops it and removes every listener. */
export const start = (root, { api: API, assets }) => {
  const stop = begin();
  const Scene = makeScene(root, assets);

  const $ = (s, r = root) => r.querySelector(s),
    $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`),
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let R = build(REPORTS[0]),
    M = R.M,
    by = R.by,
    off = R.off,
    cur = null,
    topic = null,
    plan = [],
    reps = [...REPORTS];
  const ST = {
    low: "Below range",
    high: "Above range",
    diff: "Not as expected",
    in: "In range",
    none: "No range given",
    check: "Please check",
  };
  const MK = {
    low: "M0 2h10L5 10z",
    high: "M0 9h10L5 1z",
    diff: "M0 9h10L5 1z",
    in: "M5 0a5 5 0 100 10A5 5 0 005 0z",
    none: "M0 4h10v2H0z",
    check: "M4 0h2v7H4zM4 8.5h2v2H4z",
    near: "M5 0a5 5 0 100 10A5 5 0 005 0zm0 2.4a2.6 2.6 0 110 5.2 2.6 2.6 0 010-5.2z",
  };
  const mark = (s) => `<svg class="mk" viewBox="0 0 10 11" aria-hidden="true"><path d="${MK[s]}"/></svg>`,
    cls = (m) => (m.near ? "near" : m.st === "diff" ? "high" : m.st);
  const sk = (m) => (m.near ? "near" : m.st),
    stx = (m) => (m.near ? "Borderline" : ST[m.st]),
    nears = (id) => M.filter((m) => m.near && (!id || m.sys === id));
  const nice = (v) => (/\.9+$/.test(String(v)) ? Math.round(v) : v);
  const range = (m) =>
    m.band
      ? `${m.band[0].toUpperCase() + m.band.slice(1)}: ${m.lo !== null ? "below " + nice(m.lo) : "above " + nice(m.hi)}`
      : m.q
        ? m.ref
          ? `Expected: ${m.ref}`
          : "Usually negative"
        : m.many
          ? "Several ranges on the report"
          : m.lo === null && m.hi === null
            ? "No range on the report"
            : m.lo === null
              ? `Below ${nice(m.hi)}`
              : m.hi === null
                ? `Above ${nice(m.lo)}`
                : `${m.lo} to ${m.hi}`;
  // The lab's range in words, shown under the bar so the value always has something to compare with
  const labRange = (m, unit) => {
    const plain = !m.q && !m.many && !m.band && (m.lo !== null || m.hi !== null),
      r = range(m),
      g = unit && plain && m.st !== "none" ? geo(m) : null,
      c = g ? Math.round(Math.min(100, g.l + g.w / 2)) : 0;
    return `<span class="lr"${g ? ` style="width:fit-content;position:relative;left:${c}%;transform:translateX(-${c}%)"` : ""}>${plain ? `Lab range <b>${esc(r[0].toLowerCase() + r.slice(1))}</b>${unit && m.unit ? " " + m.unit : ""}` : esc(r)}</span>`;
  };
  const chip = (id, full) => {
    const m = by[id];
    return m
      ? `<button class="chip ${cls(m)}" data-m="${id}" title="${m.name}: ${esc(m.val)} ${m.unit}, ${stx(m)}">${mark(sk(m))}${m.short}${full ? " " + esc(m.val) + (m.unit === "%" ? "%" : "") : ""}</button>`
      : "";
  };
  const cnt = (s) => M.filter((m) => m.st === s).length,
    sysM = (id) => M.filter((m) => m.sys === id),
    outs = (id) => sysM(id).filter((m) => off.includes(m)).length,
    SYS = () => SYSTEMS.filter((s) => sysM(s.id).length),
    info = (id) =>
      X[id] ||
      (C[id]
        ? [C[id].w, "It is read together with your other results.", [...new Set([...C[id].fl, ...C[id].fh].map((z) => z[0]))].slice(0, 5)]
        : XU);
  const EX = () => R.extra.filter((m) => ["low", "high", "diff", "check"].includes(m.st)),
    UN = () => M.filter((m) => m.st === "check"),
    UNK = "Your lab marked this one. What it means depends on how the lab does the test, so ask the lab or your doctor.";
  const title = (f) => {
    const o = (i) => f.ids.includes(i);
    return f.id === "sugar" && !o("fbs") && !o("hba1c")
      ? "Your insulin is above range"
      : f.id === "lipid" && !["ldl", "nonhdl", "tc", "tg"].some(o)
        ? "Your blood fats need a look"
        : f.id === "markers" && f.ids.length > 1
          ? "Some markers need a doctor's view"
          : T[f.id].h;
  };
  const geo = (m) => {
    const a = m.lo ?? 0,
      b = m.hi ?? Math.max(m.n, m.lo) * 1.35,
      s = b - a;
    let x0 = Math.min(a, m.n) - s * 0.22,
      x1 = Math.max(b, m.n) + s * 0.22;
    if (x0 < 0) x0 = 0;
    if (m.hi === null) x1 = b;
    const p = (v) => ((v - x0) / (x1 - x0)) * 100;
    return { l: p(a), w: p(b) - p(a), v: Math.min(97, Math.max(3, p(m.n))), p };
  };
  // The bar: green is the lab's range, pink is outside it. big adds a label with the person's own value above the dot.
  const gauge = (m, big) =>
    m.q || m.st === "none" || m.st === "check" || (m.lo === null && m.hi === null)
      ? ""
      : ((g) => {
          const e = Math.min(100, g.l + g.w);
          return `<span class="gz ${sk(m)}${big ? " big" : ""}" role="img" aria-label="${range(m)}, yours ${esc(m.val)}">${big ? `<b style="--v:${g.v}%">Yours ${esc(m.val)}</b>` : ""}<span class="zs">${g.l > 0.5 ? `<i style="flex:${g.l} 0 0"></i>` : ""}<i class="ok" style="flex:${e - g.l} 0 0"></i>${e < 99.5 ? `<i style="flex:${100 - e} 0 0"></i>` : ""}<em style="left:${g.v}%"></em></span></span>`;
        })(geo(m));
  const pt = (p, r) => {
    const a = Math.PI * (1 - p / 100);
    return [120 + r * Math.cos(a), 118 - r * Math.sin(a)].map((v) => +v.toFixed(1));
  };
  const seg = (p, q, r) => `M${pt(p, r)}A${r} ${r} 0 0 1 ${pt(q, r)}`;
  const HUE = { low: "#ff6b81", high: "#ff6b81", near: "#ffb84d", in: "#8fd3cd", none: "#6d8f8b", diff: "#ff6b81", check: "#ffb84d" };
  const arc = (m, big) => {
    const g = geo(m),
      e = Math.min(100, g.l + g.w),
      c = HUE[sk(m)],
      [x, y] = pt(g.v, 96);
    return `<svg class="arc" viewBox="0 0 240 ${big ? 158 : 134}" role="img" aria-label="${m.name} ${m.val} ${m.unit}. Lab range ${range(m)}"><path d="${seg(0, 100, 96)}" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="16" stroke-linecap="round"/><path d="${seg(g.l, e, 96)}" fill="none" stroke="#58b39c" stroke-width="16" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="20" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="4"/><text x="120" y="108" text-anchor="middle" font-size="${big ? 50 : 46}" font-weight="650">${m.val}</text>${big ? `<text x="120" y="130" text-anchor="middle" font-size="13" opacity=".8">${m.unit}</text><text x="120" y="152" text-anchor="middle" font-size="13" opacity=".8">Lab range ${range(m).toLowerCase()}</text>` : ""}</svg>`;
  };
  const story = (id) => R.F.find((f) => f.ids.includes(id)),
    lead = (f) => LEAD[f.id].map((i) => by[i]).find((m) => m && off.includes(m)) || f.ids.map((i) => by[i]).find((m) => !m.q);

  // ---------- full stops ----------
  // Headings, labels and one line texts end without a full stop. Text with two or more sentences keeps them. Chat answers are left as they are.
  const LINES = "h1,h2,h3,h4,p,dd,li,small,summary,span,b",
    noStop = (root) => {
      const cut = (n) => {
        if (n && /(^|[^.])\.\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\.\s*$/, "");
      };
      const last = (e) => {
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        let n,
          z = null;
        while ((n = w.nextNode())) if (n.nodeValue.trim()) z = n;
        return z;
      };
      for (const e of [...(root.matches?.(LINES) ? [root] : []), ...root.querySelectorAll(LINES)]) {
        if (e.closest("#log")) continue;
        const x = e.textContent.trim(),
          head = /^H\d$/.test(e.tagName);
        if (!x.endsWith(".") && !(head && e.querySelector("br"))) continue;
        if (
          /^(SPAN|B|SMALL)$/.test(e.tagName) &&
          ((e.closest("p,li,dd,h1,h2,h3") && !e.matches(".dl span")) || (e.nextSibling?.nodeType === 3 && e.nextSibling.nodeValue.trim()))
        )
          continue;
        if (head) {
          cut(last(e));
          e.querySelectorAll("br").forEach((b) => cut(b.previousSibling));
        } else if (!/[.!?:]\s+\S/.test(x)) cut(last(e));
      }
    };
  noStop(root);
  keep(
    new MutationObserver((l) => {
      for (const m of l)
        for (const n of m.addedNodes) {
          const e = n.nodeType === 3 ? m.target : n;
          if (e.nodeType === 1 && e.isConnected && e !== root) noStop(e);
        }
    }),
  ).observe(root, { childList: true, subtree: true });

  // ---------- overlay ----------
  const ov = $("#ov");
  let back = null;
  const openOv = (html) => {
    ov.classList.toggle("still", !ov.hidden);
    if (ov.hidden) back = document.activeElement;
    ov.innerHTML = `<div class="scrim" data-close></div>${html}`;
    $(".dr", ov)?.insertAdjacentHTML("afterbegin", `<i class="grab" aria-hidden="true"></i>`);
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    $("[role=dialog]", ov).focus();
  };
  const closeOv = (from) => {
    leave(typeof from === "string" ? from : "");
    ov.hidden = true;
    ov.innerHTML = "";
    document.body.style.overflow = "";
    if (back?.isConnected) back.focus();
  };
  window.addEventListener(
    "keydown",
    (e) => {
      if (ov.hidden) return;
      if (e.key === "Escape") closeOv();
      if (e.key === "Tab") {
        const f = $$("button,a,summary", ov),
          a = document.activeElement;
        if (e.shiftKey && (a === f[0] || a.role === "dialog")) {
          e.preventDefault();
          f.at(-1).focus();
        } else if (!e.shiftKey && a === f.at(-1)) {
          e.preventDefault();
          f[0].focus();
        }
      }
    },
    { signal: life.signal },
  );

  const meaning = (m) => {
    const x = info(m.id),
      f = story(m.id);
    return m.near
      ? `In range, but close to the ${m.near === "low" ? "lower" : "upper"} limit. This is not a problem by itself. Look at it again at your next test.`
      : m.st === "in"
        ? "This is where the lab expects it to be."
        : m.st === "none"
          ? m.many
            ? "The lab printed more than one range, by sex, age, cycle day or time of day. We do not pick one for you, so ask your doctor which applies."
            : "The lab printed no range, so it is shown for information only."
          : m.st === "diff"
            ? "The lab expected something else here. " + x[1]
            : `It is ${m.st === "low" ? "below" : "above"} this lab's range. ${f && f.ids.length > 1 && f.id !== "other" ? `It is one of ${f.ids.length} results telling the same story.` : x[1]}`;
  };
  const drawer = (id) => {
    if (by[id].st === "check") return askCheck(id);
    if (off.includes(by[id])) {
      const m = by[id],
        f = story(id),
        d = deepOf(m),
        li = lib(m),
        x = info(id),
        ac = actions(m, f),
        t = T[f.id],
        ids = f.id === "other" ? [id] : order(f),
        wy = li ? (m.st === "low" ? li.fl : li.fh) : [];
      return openOv(`<section class="dr" role="dialog" aria-modal="true" aria-label="${m.name}" tabindex="-1"><div class="dh dk"><button class="x" data-close aria-label="Close">×</button><h2 style="font-size:24px;padding-top:8px">${m.name}</h2>${d?.say ? `<p class="soft">Say it: ${d.say}</p>` : ""}<p style="font:650 40px/1.2 Sora;margin-top:10px">${esc(m.val)} <small style="font:500 17px DM Sans">${m.unit}</small></p>${gauge(m, 1)}${labRange(m, 1)}<p style="margin-top:10px">${far(m)}</p></div>
  <div class="db">${ids.length > 1 ? `<div><h3>All ${ids.length} results in this story</h3><div class="mks" role="group" aria-label="Results in this story">${ids.map((i) => `<button data-mk="${i}" aria-pressed="${i === id}" class="${cls(by[i])}"><b>${esc(by[i].val)}</b><span>${by[i].short}</span></button>`).join("")}</div></div>` : ""}<div><h3>What is it?</h3><p style="font-size:17px">${esc(what(m))}</p></div>
  ${d ? `<div><h3>What you may notice</h3><ul class="dl">${d.f.map((z) => `<li><span><b>${z[1]}</b>${z[2]}</span></li>`).join("")}</ul></div>` : ""}${dirT(m) || d ? `<div><h3>${m.st === "diff" ? "What does it mean?" : `What does ${dirW(m)} mean?`}</h3><p>${esc(dirT(m) || d.n)}</p></div>` : ""}
  ${wy.length ? `<div><h3>Why it can happen</h3>${wy.map((w) => `<details><summary>${esc(w[0])}</summary><p>${esc(w[1])}</p></details>`).join("")}</div>` : ""}${li ? `<div><h3>Inside your body</h3><div class="insr">${li.i.map((z) => `<p>${esc(z)}</p>`).join("")}</div></div>` : ""}
  <div><h3>What can you do?</h3><ul class="dl ok">${ac
    .slice(0, 4)
    .map((a) => `<li><span><b>${a.h}</b>${a.p}</span></li>`)
    .join(
      "",
    )}</ul></div><p class="urgent2"><b>When to get help faster.</b> ${esc(!f.first && li?.a[1] && !/^(Talk|Ask)/.test(li.a[1]) ? li.a[1] : RED[f.id])}</p>
  <button class="btn alt" data-askm="${id}">Ask CURA about this</button><p class="soft sm">Read from page ${m.page} of your report. ${li ? "Explanation from the SuperShyft medical library. " : ""}${li?.u ? `Read more: <a href="${esc(li.u[1])}" target="_blank" rel="noopener">${esc(li.u[0])}</a>. ` : ""}</p></div></section>`);
    }
    const m = by[id],
      x = info(id),
      f = story(id),
      t = f && T[f.id];
    openOv(`<section class="dr" role="dialog" aria-modal="true" aria-label="${m.name}" tabindex="-1"><div class="dh dk"><button class="x" data-close aria-label="Close">×</button><h2 style="font-size:24px;padding-top:8px">${m.name}</h2>${m.q || m.st === "none" ? `<p style="font:650 40px/1.3 Sora">${esc(m.val)}</p><p class="soft">${m.unit ? m.unit + ". " : ""}${range(m)}</p>` : `<div style="max-width:330px;margin:14px auto 0">${arc(m, 1)}</div>`}<p style="text-align:center;margin-top:12px"><span class="chip ${cls(m)}">${mark(sk(m))}${stx(m)}</span></p></div>
  <div class="db"><p style="font-size:17px">${meaning(m)}</p><div><h3>What it measures</h3><p style="margin-top:6px">${lib(m) ? esc(lib(m).w) : x[0] + " " + (m.st === "in" ? x[1] : "")}</p></div><div><h3>What can move it</h3><div class="chips" style="margin-top:8px">${x[2].map((w) => `<span class="chip">${w}</span>`).join("")}</div></div>
  ${m.cens ? `<p class="soft sm">The lab printed "${esc(m.val)}". The exact number was beyond what its machine measures.</p>` : ""}${t ? `<button class="btn" data-topic="${f.id}">See the ${t.name.toLowerCase().replace("vitamin b12", "vitamin B12").replace("vitamin d", "vitamin D")} story</button>` : ""}<button class="btn alt" data-askm="${id}">Ask CURA about this</button><p class="soft sm">Read from page ${m.page} of your report.</p></div></section>`);
  };

  // ---------- dashboard ----------
  const count = () => {
    const n = nears().length;
    $("#counts").innerHTML = [
      ["in", cnt("in") - n, "in range", "in"],
      ["near", n, "borderline", "near"],
      ["off", off.length, "outside", "high"],
    ]
      .map((c) => `<button data-f="${c[0]}"><strong class="${c[3]}" data-n="${c[1]}">${c[1]}</strong><span>${c[2]}</span></button>`)
      .join("");
    if (calm || document.hidden) return;
    const t0 = performance.now(),
      f = (t) => {
        const k = Math.min(1, (t - t0) / 900),
          e = 1 - (1 - k) ** 3;
        $$("#counts strong").forEach((s) => (s.textContent = Math.round(s.dataset.n * e)));
        if (k < 1) frame(f);
      };
    frame(f);
  };
  const NW = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  // "Most of you is on track" is said only when it is true: at least two thirds of the results in range, and no more than half of the body parts outside
  const lead1h = (big, hot) => {
    const all = SYS().length,
      w = (n) => (NW[n] || n + "").toLowerCase(),
      ranged = M.filter((m) => !["none", "check"].includes(m.st)).length;
    if (off.length * 3 <= ranged && big * 2 <= all)
      return `Most of you is on track, but ${hot(`${w(big)} body part${big > 1 ? "s need" : " needs"} a look`)}`;
    if (all === 1)
      return `Your ${["markers", "other"].includes(SYS()[0].id) ? "" : low1(PART[SYS()[0].id]) + " "}results ${hot("need a look")}`;
    return big === all
      ? `All ${w(all)} body parts we checked ${hot("need a look")}`
      : `${hot(`${w(big)[0].toUpperCase() + w(big).slice(1)} of the ${w(all)}`)} body parts we checked ${big > 1 ? "need" : "needs"} a look`;
  };
  const head = () => {
    $("#sw").innerHTML = reps.map((r, i) => `<button data-rep="${i}" aria-pressed="${r.key === R.key}">${r.label}</button>`).join("");
    $("#who").textContent = [R.who, R.src, R.date].filter(Boolean).join(", ");
    const big = SYS().filter((s) => outs(s.id)).length,
      nn = nears().length;
    const hot = (t) => `<span style="color:#ffe2b5">${t}</span>`;
    $("#dh1").innerHTML = R.first.length
      ? "Please show this report to a doctor first."
      : big
        ? lead1h(big, hot)
        : nn
          ? `Nothing is outside range, but ${hot(`${(NW[nn] || nn + "").toLowerCase()} result${nn > 1 ? "s are" : " is"} borderline`)}`
          : "Every result we can explain is in range.";
    $("#go1").innerHTML = R.first.length
      ? `<button class="btn" data-jump="next">What to do now</button>`
      : big || nn
        ? `<button class="btn" data-jump="parts">See what my blood noticed</button>`
        : `<button class="btn" data-jump="half">Keep it that way</button>`;
    const nr = M.filter((m) => m.st === "none");
    $("#good").innerHTML =
      `<span class="soft sm" style="flex-basis:100%">${M.length} results read and explained${nr.length ? `, including ${nr.length} with no single lab range to compare with` : ""}</span>${nr.map((m) => chip(m.id, 1)).join("")}`;
    const xo = EX();
    $("#xnote").hidden = !xo.length;
    $("#xnote").innerHTML = xo.length
      ? `<b>Also outside range:</b> ${xo.map((m) => `${esc(m.name)} ${esc(m.val)} ${m.unit}`).join(", ")}. Show ${xo.length > 1 ? "these" : "this"} to your doctor too. <button data-jump="extra">See ${xo.length > 1 ? "them" : "it"}</button>`
      : "";
    const un = UN();
    $("#unote").hidden = !un.length;
    $("#unote").innerHTML = un.length
      ? `<b>${un.length} number${un.length > 1 ? "s" : ""} we could not read for sure:</b> ${un.map((m) => m.name).join(", ")}. ${un.length > 1 ? "They are" : "It is"} left out until you check. <button data-check="${un[0].id}">Check now</button>`
      : "";
    const us = R.unsafe;
    $("#nnote").hidden = !us.length;
    $("#nnote").innerHTML = us.length
      ? `<b>We do not know the unit your lab used for ${us.map((m) => esc(m.name)).join(", ")}.</b> So we could not run our safety check there. Please ask your doctor.`
      : "";
    $("#first").hidden = !R.first.length;
    $("#first").innerHTML = R.first.length
      ? `<div class="wrap">${pic("obj-steth")}<div><h2 style="font-size:24px">${NW[R.first.length] || R.first.length} result${R.first.length > 1 ? "s are" : " is"} far outside the range</h2><p style="margin-top:6px">Call or visit a doctor today, and take the report along. Yellow eyes, confusion, heavy sleepiness or swelling? Call 112 or go to a hospital now.</p><div class="chips" style="margin-top:12px">${R.first.map((m) => chip(m.id, 1)).join("")}</div></div><button class="btn" data-jump="next">What to do now</button></div>`
      : "";
  };
  const stage = () => {
    const small = innerWidth <= 860,
      S = 0.52,
      fx = 500 - 416 * S,
      fy = isF() ? 57 : 44,
      Q = 318,
      cy = 360,
      ord = [...M.filter((m) => m.st === "in"), ...M.filter((m) => m.st === "none" || m.st === "check"), ...off],
      wd = Math.min(7, 420 / ord.length);
    bodySpots();
    $("#stage").setAttribute("viewBox", small ? "160 20 680 680" : "0 20 1000 680");
    $("#stage").setAttribute("aria-label", `Body figure inside a ring of ${M.length} marks, one for each result`);
    ord.sort((a, b) => off.includes(a) - off.includes(b) || !!a.near - !!b.near);
    const ticks = ord
      .map((m, i) => {
        const a = ((-90 + ((i + 0.5) * 360) / ord.length) * Math.PI) / 180,
          c = Math.cos(a),
          s = Math.sin(a),
          o = m.st === "in" ? 0 : 12;
        return `<line class="tk k-${m.near ? "near" : off.includes(m) ? "off" : m.st}" style="stroke-width:${wd}px;--i:${i}" data-m="${m.id}" x1="${(500 + Q * c).toFixed(1)}" y1="${(cy + Q * s).toFixed(1)}" x2="${(500 + (Q - 20 - o) * c).toFixed(1)}" y2="${(cy + (Q - 20 - o) * s).toFixed(1)}" stroke="${m.near ? "#ffb84d" : m.st === "in" ? "#8fd3cd" : m.st === "none" || m.st === "check" ? "#6d8f8b" : "#ff6b81"}"></line>`;
      })
      .join("");
    const NM = {
      blood: "Blood and iron",
      sugar: "Sugar",
      heart: "Heart",
      kidney: "Kidneys, urine",
      vitamins: "Vitamins",
      inflam: "Inflammation",
      liver: "Liver",
      thyroid: "Thyroid",
    };
    const spots = SPOTS.filter((s) => sysM(s[0]).length)
      .map(([id, x, y, side, ly], i) => {
        const px = fx + x * S,
          py = fy + y * S,
          o = outs(id),
          nb = nears(id).length,
          c = o ? "#ff5a72" : nb ? "#ffb84d" : "#7fe0d6",
          L = side === "l",
          bx = L ? 0 : 812,
          ex = L ? 188 : 812;
        return `<g class="spot" style="--i:${i}" data-sys="${id}" tabindex="0" role="button" aria-label="${NM[id]}: ${o ? o + " outside range" : nb ? nb + " borderline" : "all in range"}">${small ? "" : `<path d="M${px} ${py}L${ex + (L ? 34 : -34)} ${ly + 30}H${ex}" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width="2"/>${o ? `<path class="bm1" pathLength="100" d="M${px} ${py}L${ex + (L ? 34 : -34)} ${ly + 30}H${ex}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` : ""}<rect class="pill" x="${bx}" y="${ly}" width="188" height="60" rx="30" fill="#0f4743"/><circle cx="${bx + 27}" cy="${ly + 30}" r="9" fill="${c}"/><text x="${bx + 47}" y="${ly + 27}" font-size="18" font-weight="650">${NM[id]}</text><text x="${bx + 47}" y="${ly + 47}" font-size="15" style="fill:${o ? "#ffb3bf" : nb ? "#ffc56e" : "#a9c6c2"}">${o ? o + " outside range" : nb ? nb + " borderline" : "All in range"}</text>`}<circle class="${o ? "h" : ""}" cx="${px}" cy="${py}" r="${o ? 27 : 15}" fill="${c}" opacity=".25"/><circle cx="${px}" cy="${py}" r="${o ? 10 : 7}" fill="${c}" stroke="#fff" stroke-width="2.5"/>${small ? `<circle cx="${px}" cy="${py}" r="34" fill="transparent"/>` : ""}</g>`;
      })
      .join("");
    $("#stage").innerHTML =
      `<defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="1000" height="665" fill="url(#fd)"/></mask><radialGradient id="glw"><stop offset="0" stop-color="#3fd0c0" stop-opacity=".38"/><stop offset="1" stop-color="#3fd0c0" stop-opacity="0"/></radialGradient></defs><circle cx="500" cy="${cy}" r="300" fill="url(#glw)" style="pointer-events:none"/><g>${ticks}</g><image href="${assets}/img/${figPic()}.webp" x="${fx}" y="${fy}" width="${832 * S}" height="${1300 * S}" mask="url(#fm)" style="pointer-events:none"/>${spots}`;
  };
  // One abnormal result, explained from the start
  const low1 = (t) => t[0].toLowerCase() + t.slice(1),
    nick = (m) => (/^(MC|RD|UI|TI|LD|HD|BU|PD|MP|AL|AS|TS|T3|T4|ES|hs|CR|eG|Hb)/.test(m.short) ? m.name : m.short);
  const dirW = (m) => (m.st === "diff" ? "not clear" : m.st);
  const far = (m) =>
    m.lo === null && m.hi === null && !m.q
      ? `Yours is ${m.val}. Your lab marked it ${m.st}, and printed no range.`
      : m.band
        ? `Yours is ${m.val}. The lab calls ${m.lo !== null ? "anything below " + nice(m.lo) : "anything above " + nice(m.hi)} "${m.band.toLowerCase()}".`
        : m.q
          ? `This lab expected "${m.ref || "clear"}". Yours was "${m.val}".`
          : m.st === "low"
            ? `Yours is ${m.cens === "<" ? "under " + nice(m.n) : m.val}. This lab expects at least ${nice(m.lo)}.`
            : `Yours is ${m.cens === ">" ? "over " + nice(m.n) : m.val}. This lab expects ${m.ex ? "less than" : "up to"} ${nice(m.hi)}.`;
  const lib = (m) => C[m.id],
    dirT = (m) => (m.st === "low" ? lib(m)?.lo : m.st === "high" ? lib(m)?.hi : "") || (lib(m)?.x ? UNK : ""),
    what = (m) => lib(m)?.w || deepOf(m)?.w || info(m.id).slice(0, 2).join(" ");
  // Tips: a far-out result gets doctor steps only. Otherwise the medical library's tips for this result, or for the story it belongs to.
  const actions = (m, f) => {
    const old = T[f.id].help.map((h, i) => ({
      ic: h[0],
      h: h[1],
      p: HOW[f.id]?.[i] || h[2],
      k: f.first || f.id === "other" ? "" : f.id + i,
    }));
    if (f.first) return old;
    const side = m.st === "low" ? "low" : "high",
      src = TIPS[side][m.id] ? m.id : f.id === "iron" ? "hb" : "",
      pick = src && TIPS[src === m.id ? side : "low"][src],
      d = deepOf(m),
      doc = lib(m)?.a[0],
      docA = doc ? [{ ic: "doctor", h: "Talk to your doctor", p: doc, k: "" }] : [];
    if (src)
      return C[src].s
        .map((p, i) => ({ ic: HEAD[src][i][0], h: HEAD[src][i][1], p, k: src + ":" + i }))
        .filter((_, i) => pick === 1 || pick.includes(i))
        .concat(docA);
    const own = d?.d ? d.d.map((a) => ({ ic: a[0], h: a[1], p: a[2], k: "" })) : ["other"].includes(f.id) ? [] : old;
    return docA.length ? own.filter((a) => a.ic !== "doctor").concat(docA) : own.length ? own : old;
  };
  const planName = (k) => (k.includes(":") ? HEAD[k.split(":")[0]][+k.split(":")[1]][1] : T[k.slice(0, -1)].help[+k.slice(-1)][1]);
  let mk = null;
  const picBox = (m, d, pic, t) =>
    `<div class="pic" data-of="${m.id}">${pic ? `<svg id="pic" viewBox="0 0 560 200" role="img" aria-label="${CAP[d.v][0]}">${pic(false, m)}</svg><p class="picc">${CAP[d.v][0]}</p><div class="seg"><button data-pic="0" aria-pressed="true">Yours</button><button data-pic="1" aria-pressed="false">In range</button></div><small>A picture of the idea, not an exact amount.</small>` : `<div class="bigic">${mkOrgan(m)}</div>`}</div>`;
  const order = (f) => {
    const top = ["hb", "ldl", "b12", "hba1c", "bilt", "na", "tsh"].find((i) => f.ids.includes(i)) || lead(f)?.id || f.ids[0];
    return [top, ...f.ids.filter((i) => i !== top)];
  };
  let part = null;
  // Pictures for the body parts. Real organs were chosen from five looks. Parts without a drawing keep the line icon.
  const LOOKS = [
      ["real", "Real organs"],
      ["glass", "Glass organs"],
      ["figure", "On the body"],
      ["ring", "Results ring"],
      ["line", "Line icons"],
    ],
    DRAWN = ["blood", "vitamins", "heart", "kidney", "liver", "inflam", "sugar", "thyroid"];
  let look = "real"; // The chosen style
  // Real pictures. Every picture on the page is one of these, an organ, or a disease picture from the Bio-AI report. No line icons.
  const pic = (n, c = "") => `<img class="ic rl ${c}" src="${assets}/img/${n}.webp" alt="" width="216" height="216">`;
  const FOODPIC = {
    "Palak with lemon": "palak",
    "Methi sabzi": "methi",
    "Bhindi, little oil": "bhindi",
    "Lauki or tori": "lauki",
    "Seasonal sabzi": "veg",
    "Rajma or chana": "rajma",
    "Sprouted moong": "moong",
    "Masoor dal with lemon": "masoor",
    "Soya chunks or tofu": "soya",
    "Toor or moong dal": "toor",
    "Bajra roti": "bajra",
    "Jowar roti": "jowar",
    "Oats or barley": "oats",
    "Ragi roti": "ragi",
    "Whole wheat roti": "roti",
    Dahi: "dahi",
    "Low fat dahi": "dahi",
    "Fortified milk (+F)": "milk",
    "Dahi, at another meal": "dahi",
    "Homemade dahi": "dahi",
    "Whole eggs": "egg",
    "Egg whites, one yolk": "egg",
    "Fish, steamed or curried": "fish",
    "Lean mutton, small portion": "curry",
    "Chicken, grilled": "drum",
    "Boiled eggs": "egg",
    "Amla or guava": "amla",
    "Apple or pear, with skin": "apple",
    "Papaya, one bowl": "papaya",
    "Seasonal fruit": "fruit",
    "Til, one spoon": "til",
    "Pumpkin seeds": "pumpkin",
    "Walnuts or almonds": "almond",
    "Flaxseed, one spoon": "flax",
    "A handful of nuts": "almond",
    "Keep chai an hour away from meals": "chai",
    "Plain chaas": "chaas",
    "Water, all through the day": "water",
    "Water or nimbu pani": "water",
  };
  const BOWLPIC = { sabzi: "veg", dal: "toor", grain: "roti", milk: "dahi", egg: "egg", fruit: "fruit", nuts: "almond", drink: "water" }; // A food added later without its own picture shows its bowl
  const foodPic = (b) => "food-" + (FOODPIC[b.pick.name] || BOWLPIC[b.id]);
  // The food that helps this person's results the most. When food has to wait for a doctor, a plain sabzi picture.
  const myFood = () => {
    const t = !R.first.length && ADV().thali[dietF];
    return !t || t.stop ? "food-veg" : foodPic(t.bowls.reduce((a, b) => (b.score > a.score ? b : a)));
  };
  const partPic = (id) => (DRAWN.includes(id) ? "real-" + id : OTHERPIC[id] || "obj-vial");
  const OTHERPIC = { bones: "obj-bone" }; // Hormones, markers and other tests show the blood tube
  // Each test has a picture of its own, so two cards beside each other never look the same. A test without one uses its body part.
  const MPIC = Object.fromEntries(
    Object.entries({
      "mk-hb": "hb",
      "mk-esr": "esr esra",
      "obj-vial": "hct",
      "real-blood": "rbc ubld urbc",
      "mk-cellsize": "mcv rdw rdwg rdwi mentzer gk",
      "mk-cellcolour": "mch mchc",
      "real-inflam": "wbc uleu upus hscrp",
      "mk-neut": "neut aneut",
      "mk-lymph": "lymph alymph",
      "mk-mono": "mono amono",
      "mk-eos": "eos aeos",
      "mk-baso": "baso abaso ige",
      "mk-platelets": "plt",
      "mk-plateletsize": "mpv pdw",
      "mk-iron": "iron",
      "mk-carrier": "tibc uibc tsat",
      "mk-ferritin": "ferritin",
      "mk-sugar": "fbs",
      "mk-hba1c": "hba1c",
      "ill-diabetes": "eag",
      "real-sugar": "ins",
      "mk-lipids": "tc ratio lratio hlratio",
      "mk-fatdrops": "tg vldl",
      "mk-hdl": "hdl",
      "ill-lipid": "ldl",
      "mk-particle": "nonhdl lpa apob",
      "mk-bile": "bilt bild bili",
      "mk-protein": "tp alb glob ag hcy urea bun bcr ucrr",
      "mk-crystals": "ua um20",
      "mk-salt": "na cl",
      "mk-banana": "k",
      "obj-bone": "ca phos cai pth igf",
      "mk-epi": "uepi",
      "mk-bacteria": "um1 unit",
      "mk-urine": "uph usg uvol ucol uapp uglu upro uket ubil uuro um19 um0 uoth",
      "food-milk": "b12 prl",
      "mk-sun": "vitd",
      "food-amla": "vitc",
      "food-almond": "mg",
      "food-pumpkin": "zn",
      "obj-dumbbell": "testo ck",
      "obj-brain": "cort",
    }).flatMap(([p, l]) => l.split(" ").map((i) => [i, p])),
  );
  const mkPic = (m) => (/^(lh|fsh)$/.test(m.id) && isF() ? "ill-pcos" : MPIC[m.id] || partPic(m.sys)),
    mkOrgan = (m) => `<img class="og" src="${assets}/img/${mkPic(m)}.webp" alt="" width="216" height="216">`;
  // The body matches the person: read from the report, or from their own answer when the report does not say.
  const isF = () => (sexOf(R) || B.sex) === "f",
    figPic = () => (isF() ? "figure-f" : "figure");
  // Her arms are slimmer, so the blood dot moves in with them
  const ARMX = SPOTS.find((s) => s[0] === "blood")?.[1],
    bodySpots = () => {
      const s = SPOTS.find((z) => z[0] === "blood");
      if (s) s[1] = ARMX + (isF() ? 26 : 0);
    };
  const organ = (id) => {
    const sp = SPOTS.find((s) => s[0] === id),
      a = sysM(id),
      o = outs(id),
      n = nears(id).length,
      r = 100 / (a.length || 1);
    if (look === "ring")
      return `<svg class="og rgp" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" stroke="#58b39c"/>${n ? `<circle cx="24" cy="24" r="19" stroke="#ffb84d" pathLength="100" stroke-dasharray="${(o + n) * r} 100"/>` : ""}${o ? `<circle cx="24" cy="24" r="19" stroke="#cc203b" pathLength="100" stroke-dasharray="${o * r} 100"/>` : ""}<text x="24" y="29.5" text-anchor="middle">${o || n || a.length}</text></svg>`;
    if (!DRAWN.includes(id) || look === "line" || (look === "figure" && !sp))
      return `<img class="og" src="${assets}/img/${OTHERPIC[id] || "obj-vial"}.webp" alt="" width="216" height="216">`;
    if (look === "figure")
      return `<svg class="og fig ${o ? "r" : ""}" viewBox="${sp[1] - 170} ${sp[2] - 170} 340 340" aria-hidden="true"><rect x="-200" y="-200" width="1300" height="1800" fill="#063533"/><image href="${assets}/img/${figPic()}.webp" width="832" height="1300"/><circle cx="${sp[1]}" cy="${sp[2]}" r="62" opacity=".35"/><circle cx="${sp[1]}" cy="${sp[2]}" r="27" stroke="#fff" stroke-width="8"/></svg>`;
    return `<img class="og" src="${assets}/img/${look}-${id}.webp" alt="" width="216" height="216">`;
  };
  // Goals show the body part they are about, in the chosen style. The ring and line styles say too little here, so those use the real pictures.
  const GPART = {
    iron: "blood",
    b12: "vitamins",
    vitd: "vitamins",
    sugar: "sugar",
    ldl: "heart",
    tg: "heart",
    hdl: "heart",
    liver: "liver",
    uric: "kidney",
    kidney: "kidney",
    salts: "kidney",
    thyroid: "thyroid",
    inflam: "inflam",
  };
  const GMK = {
    iron: "mk-iron",
    b12: "food-milk",
    vitd: "mk-sun",
    sugar: "mk-sugar",
    ldl: "ill-lipid",
    tg: "mk-fatdrops",
    hdl: "mk-hdl",
    uric: "mk-crystals",
    salts: "mk-salt",
  };
  const goalPic = (k) => {
    const p = GPART[k];
    return GMK[k]
      ? `<img class="og" src="${assets}/img/${GMK[k]}.webp" alt="" width="216" height="216">`
      : !p
        ? `<img class="og" src="${assets}/img/${k === "keep" ? "real-heart" : "obj-vial"}.webp" alt="" width="216" height="216">`
        : ["glass", "figure"].includes(look)
          ? organ(p)
          : `<img class="og" src="${assets}/img/real-${p}.webp" alt="" width="216" height="216">`;
  };
  const homeOf = (f) => by[order(f)[0]].sys,
    firstS = (t) => (String(t).match(/^.*?[.!?](?=\s|$)/) || [t])[0];
  const badSys = () => [...new Set([...R.F.filter((f) => f.id !== "other").map(homeOf), ...SYS().map((z) => z.id)])].filter((i) => outs(i)),
    edgeSys = () =>
      SYS()
        .map((z) => z.id)
        .filter((i) => !outs(i) && nears(i).length);
  // One card for each story in this body part. A result that belongs elsewhere, or to no story, gets a card of its own.
  const cardsOf = (p) => {
    const A1 = [];
    for (const f of R.F) {
      const ids = f.ids.filter((i) => by[i].sys === p);
      if (!ids.length) continue;
      if (f.id !== "other" && homeOf(f) === p) A1.push([f, order(f).filter((i) => ids.includes(i))]);
      else ids.forEach((i) => A1.push([f, [i]]));
    }
    return A1;
  };
  // On a phone the first card is open and the others are one line each, until tapped
  const card = ([f, ids], n) => {
    const x = n > 0;
    const m = by[ids[0]],
      k = CARD[f.id],
      own = f.id !== "other" && homeOf(f) === m.sys && k && (!k.dir || k.dir === m.st);
    const w = own ? k.w : firstS(what(m)),
      y = own ? k.y : firstS(dirT(m) || deepOf(m)?.n || UNK);
    return `<article class="cd${x ? " shut" : ""}"><div class="hd">${mkOrgan(m)}<div><h3>${own ? title(f) : m.name}</h3><p><span class="vl">${ids.length > 1 ? m.short + " " : ""}${esc(m.val)} ${m.unit}</span><span class="chip ${cls(m)}">${mark(sk(m))}${stx(m)}</span></p></div><button class="fd" data-fold aria-expanded="${!x}" aria-label="${x ? "Show" : "Hide"} ${own ? title(f) : m.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div><div>${gauge(m, 1)}${labRange(m, 1)}</div><dl><div><dt>What it does</dt><dd>${esc(w)}</dd></div><div><dt>Yours</dt><dd>${esc(y)}</dd></div></dl><div class="btns"><button class="btn alt" data-m="${m.id}">Know more</button>${ids.length > 1 ? `<span class="inn">${ids.length - 1} more result${ids.length > 2 ? "s" : ""} inside</span>` : ""}</div></article>`;
  };
  const parts = () => {
    const bad = badSys(),
      edge = edgeSys(),
      all = [...bad, ...edge],
      ok = SYS().filter((z) => !all.includes(z.id)),
      S1 = (i) => SYSTEMS.find((z) => z.id === i);
    if (!all.includes(part)) part = all[0] || null;
    $("#pth").textContent = bad.length ? "What needs a look" : edge.length ? "Close to the edge" : "Every body part looks good";
    $("#ptp").textContent = all.length ? "Tap a body part to see its cards." : "";
    $("#tabs").hidden = !all.length;
    $("#tabs").innerHTML = all
      .map((i) => {
        const o = outs(i),
          n = nears(i).length;
        return `<button data-part="${i}" aria-pressed="${i === part}">${organ(i)}<span>${PART[i]}<small class="${o ? "n" : "b"}">${o ? `${o} outside` : `${n} borderline`}</small></span></button>`;
      })
      .join("");
    const nb = part ? nears(part) : [];
    $("#cards").innerHTML = part
      ? `${outs(part) ? `<div class="cds">${cardsOf(part).map(card).join("")}</div>` : ""}${nb.length ? `<div class="nr"><h3>Borderline, keep an eye on ${nb.length > 1 ? "these" : "this"}</h3><p class="soft">Still in range, but within ${ADV().borderline_percent}% of the lab's limit. No need to worry.</p><div class="rts">${nb.map(tile).join("")}</div></div>` : ""}`
      : "";
    slide("#tabs");
    travel();
    $$("#dn [data-gp]").forEach((e) => (e.innerHTML = goalPic(e.dataset.gp)));
    $("#okp").innerHTML = ok.length
      ? `<p class="soft" style="font-weight:600">${all.length ? "Nothing to worry about here" : "All in range"}</p><div class="chips">${ok.map((z) => `<button class="chip in" data-sys="${z.id}">${mark("in")}${PART[z.id]}</button>`).join("")}</div>`
      : "";
  };
  let filt = "off",
    sysF = "";
  const tile = (m) =>
    `<button class="rt ${cls(m)}" data-m="${m.id}"><span class="rn">${m.short}</span><span class="rv"><b>${esc(m.val)}</b> <small>${m.unit}</small></span>${gauge(m)}${m.st === "none" ? "" : labRange(m)}${m.st === "in" && !m.near ? "" : `<span class="rs2">${mark(sk(m))}${stx(m)}</span>`}</button>`;
  const tab = (a) =>
    a.length
      ? `<ul class="xt">${a.map((m) => `<li><b>${esc(m.name)}</b><span>${esc(m.val)} ${m.unit}</span><small>${range(m)}</small><em class="${cls(m)}">${mark(sk(m))}${stx(m)}</em></li>`).join("")}</ul>`
      : "";
  const list = () => {
    const q = $("#q").value.trim().toLowerCase(),
      hit = M.filter(
        (m) =>
          (q || sysF
            ? !sysF || m.sys === sysF
            : filt === "all" || (filt === "off" ? off.includes(m) : filt === "near" ? !!m.near : m.st === filt && !m.near)) &&
          (!q || (m.name + " " + m.short).toLowerCase().includes(q) || new RegExp("^" + NAME_RX[m.id], "i").test(q)),
      );
    $("#rings").innerHTML = SYS()
      .map((s) => {
        const a = sysM(s.id),
          o = outs(s.id),
          k = ((a.length - o) / a.length) * 100;
        return `<button data-sys="${s.id}" aria-pressed="${sysF === s.id}"><span class="rg"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="none" stroke="${o ? "#cc203b" : "#58b39c"}" stroke-width="6"/>${o ? `<circle cx="40" cy="40" r="35" fill="none" stroke="#58b39c" stroke-width="6" pathLength="100" stroke-dasharray="${k} 100" transform="rotate(-90 40 40)"/>` : ""}</svg>${organ(s.id)}</span><b>${s.name}</b><small>${o ? `${o} of ${a.length} outside range` : `All ${a.length} in range`.replace("All 1 in", "In")}</small></button>`;
      })
      .join("");
    $$("#rings small").forEach((e, i) => {
      const s = SYS()[i];
      if (!outs(s.id) && nears(s.id).length) {
        e.textContent = `${nears(s.id).length} borderline`;
        return;
      }
      const n = sysM(s.id).filter((m) => m.st === "none").length;
      if (n && !outs(s.id)) e.textContent = `${sysM(s.id).length - n} in range`;
    });
    $("#filters").innerHTML = [
      ["off", `Outside range ${off.length}`],
      ["all", `All ${M.length}`],
      ["near", `Borderline ${nears().length}`],
      ["in", `In range ${cnt("in") - nears().length}`],
      ...(cnt("none") ? [["none", `No lab range ${cnt("none")}`]] : []),
    ]
      .map((f) => `<button data-f="${f[0]}" aria-pressed="${!sysF && filt === f[0]}">${f[1]}</button>`)
      .join("");
    $("#list").innerHTML =
      hit.length && (filt === "off" || filt === "near") && !sysF && !q
        ? `<div class="rts" style="margin-top:22px">${SYS()
            .flatMap((s) => hit.filter((m) => m.sys === s.id))
            .map(tile)
            .join("")}</div>`
        : hit.length
          ? SYS()
              .map((s) => {
                const a = hit.filter((m) => m.sys === s.id),
                  z = a.filter((m) => /^um/.test(m.id) && m.st === "in"),
                  r = a.filter((m) => !z.includes(m)).sort((x, y) => off.includes(y) - off.includes(x));
                return a.length
                  ? `<section class="grp"><h3>${organ(s.id)}${s.name}</h3>${r.length ? `<div class="rts">${r.map(tile).join("")}</div>` : ""}${z.length ? `<details class="more"><summary>${z.length} more things looked for under the microscope, all in range</summary><div class="rts" style="margin-top:12px">${z.map(tile).join("")}</div></details>` : ""}</section>`
                  : "";
              })
              .join("")
          : `<p style="margin-top:24px">Nothing in this report matches. Try another name.</p>`;
    const xs = R.extra
        .filter((m) => !q || (m.name + " " + m.short).toLowerCase().includes(q))
        .sort((a, b) => EX().includes(b) - EX().includes(a)),
      on = !sysF && xs.length;
    $("#s-extra").hidden = !on;
    if (on) {
      const o = EX();
      $("#extra").innerHTML =
        `<h3>Also on your report</h3><p class="soft">${xs.length} more ${xs.length > 1 ? "rows" : "row"} from your report, shown just as your lab printed ${xs.length > 1 ? "them" : "it"}</p>${tab(xs.filter((m) => o.includes(m)))}${xs.some((m) => !o.includes(m)) ? `<details class="more"${q ? " open" : ""}><summary>${xs.filter((m) => !o.includes(m)).length} not outside range</summary>${tab(xs.filter((m) => !o.includes(m)))}</details>` : ""}`;
    }
  };
  let dietF = "veg",
    pg = "sabzi";
  // The rules live in the engine (backend/app/advice.py). Here we only draw what it returns.
  const ADV = () => R.view.advice,
    NEEDN = () => ADV().need_names;
  const advise = async () => {
    const own = R.key === "own",
      r0 = R,
      a = {};
    ["junk", "chai", "subs", "move"].forEach((k) => {
      if (typeof A[k] === "string") a[k] = A[k];
    });
    const j = await fetch(own ? `${API}/reports/${R.view.id}/advice` : `${API}/samples/${R.key}/advice`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answers: a }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    if (j && R === r0) {
      R.view.advice = j;
      plate();
      nextS();
    }
  };
  const SHORT = {
    "Soya chunks or tofu": "Soya or tofu",
    "Keep chai an hour away from meals": "Chai between meals",
    "Water or nimbu pani": "Water",
    "Walnuts or almonds": "Walnuts, almonds",
    "Masoor dal with lemon": "Masoor dal",
    "Palak with lemon": "Palak, lemon",
    "Fortified milk (+F)": "Fortified milk",
    "Toor or moong dal": "Toor dal",
    "A handful of nuts": "Mixed nuts",
    "Homemade dahi": "Dahi",
    "Whole wheat roti": "Wheat roti",
    "Seasonal sabzi": "Seasonal sabzi",
  };
  const plate = () => {
    $("#s-plate").hidden = !!R.first.length;
    if (R.first.length) return;
    const t = ADV().thali[dietF];
    $("#plock").hidden = !t.stop;
    $("#pbody").hidden = !!t.stop;
    if (t.stop) {
      $("#plock").innerHTML =
        `<h2>Ask your doctor before changing food</h2><p class="soft" style="margin-top:12px;font-size:20px;max-width:50ch">Some healthy foods may not suit these results. A doctor or dietitian can tell you what is right for you.</p><div class="chips" style="margin-top:16px">${t.stop.map((i) => chip(i, 1)).join("")}</div>`;
      return;
    }
    const top = [...t.bowls].sort((a, b) => b.score - a.score),
      g = t.bowls.find((b) => b.id === pg) || top[0],
      best = top.filter((b) => b.score > 0).slice(0, 3);
    pg = g.id;
    $("#pth2").textContent = t.needs.length ? "Your daily plate, built from your results" : "Your daily plate, simple and balanced";
    $("#ned").innerHTML = t.needs.length
      ? `Picked for your ${t.needs.map((n) => `<span class="${n.borderline ? "e" : ""}">${n.name}${n.borderline ? ", borderline" : ""}</span>`).join("")}`
      : "None of your results point to a special food, so this is a simple everyday mix";
    $("#diet").innerHTML = [
      ["veg", "Veg"],
      ["egg", "Veg and eggs"],
      ["non", "Everything"],
    ]
      .map((d) => `<button data-diet="${d[0]}" aria-pressed="${dietF === d[0]}">${d[1]}</button>`)
      .join("");
    const t0 = turn(t.bowls.indexOf(g), t.bowls.length);
    slide("#diet");
    $("#thali").innerHTML =
      `<div class="cen"><b>Your daily plate</b></div>` +
      t.bowls
        .map((b, i) => {
          const a = (((i / t.bowls.length) * 360 + t0) * Math.PI) / 180;
          return `<button data-pg="${b.id}" class="${best.includes(b) ? "gold" : ""}" aria-pressed="${b === g}" aria-label="${b.n}: ${b.pick.name}" style="left:${(50 + 36 * Math.cos(a)).toFixed(2)}%;top:${(50 + 36 * Math.sin(a)).toFixed(2)}%">${pic(foodPic(b))}<span>${SHORT[b.pick.name] || b.pick.name.split(",")[0]}</span></button>`;
        })
        .join("");
    const from = [...new Set(g.pick.helps.flatMap((k) => t.needs.find((n) => n.id === k).from.slice(0, 2)))].slice(0, 4);
    const res = (i) => {
      const m = by[i];
      return `<button class="chip ${cls(m)}" data-m="${i}">${mark(sk(m))}${m.short} ${m.cens === "<" ? "under " : m.cens === ">" ? "over " : ""}${+m.n}${m.unit === "%" ? "%" : ""}, ${m.near ? "borderline" : m.st}</button>`;
    };
    const also =
      g.pick.with ||
      g.also
        .filter((m) => !/^Keep chai/.test(m.name))
        .map((m) => low1(/another meal/.test(m.name) ? m.name : m.name.split(",")[0]))
        .join(", or ");
    $("#gring").hidden = !best.length;
    $("#food").innerHTML =
      `<p class="by">${g.name}</p><h3>${g.pick.name}</h3><p class="wy1">${g.pick.why}</p>${from.length ? `<div class="chips">${from.map(res).join("")}</div>` : ""}${also ? `<p class="al"><b>Also good for you:</b> ${also}</p>` : ""}`;
    spin(t0, t.bowls.map((b) => b.id).join());
    $("#les").innerHTML =
      `<h3>Cut down on these</h3><div>${t.go_easy.map((l) => `<p>${l.name}<small>${l.said ? "You said you have this often" : l.helps.length ? "For your " + l.helps.map((k) => low1(NEEDN()[k]).replace(/^(low|high) ldl/i, "$1 LDL")).join(" and ") : "Good for everyone"}</small></p>`).join("")}</div>`;
  };
  const nextS = () => {
    const real = R.F.filter((f) => f.id !== "other"),
      docF = real.filter((f) => f.first),
      now = R.first.length ? docF : real.filter((f) => !["urine"].includes(f.id)),
      miss = (f) =>
        T[f.id].tests.filter(
          (t) =>
            !(/^Ferritin/.test(t) && by.ferritin) &&
            !(/thalass/.test(t) && by.mcv?.st !== "low") &&
            !(/^Calcium/.test(t) && by.ca && by.phos),
        );
    const again = {};
    real.filter((f) => !f.first).forEach((f) => (again[T[f.id].again] ||= []).push(T[f.id].name));
    const and = (a) => a.join(", ").replace(/, ([^,]*)$/, " and $1"),
      nb = nears().length,
      ag =
        Object.entries(again)
          .map(([k, v]) => `<p style="margin-top:8px"><b>${/^\d/.test(k) ? "In " + k : k}:</b> ${and(v)}</p>`)
          .join("") +
        (nb ? `<p style="margin-top:8px">Look at your ${nb} borderline result${nb > 1 ? "s" : ""} again at your next test.</p>` : "");
    // Which results need a doctor is decided by the engine. The words are here.
    const low = (i) => by[i]?.st === "low",
      why = real
        .filter((f) => ADV().doctor_for.includes(f.id))
        .map((f) => [f, f.first ? "far outside the range" : "may need more than food and habits"]);
    const lab = (f) =>
      f.id === "iron" && low("hb")
        ? "Haemoglobin"
        : (!f.first && { liver: "Liver result", kidney: "Kidney result", sugar: "Blood sugar" }[f.id]) || T[f.id].name;
    const goals = ADV().goals,
      by3 = (w) => new Date(Date.now() + w * 6048e5).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    // A small desk calendar for the next test. It shows the month to test again, or plain days when there is no date.
    const calPic = (w) =>
      `<svg class="ic rl" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="calr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0506a"/><stop offset="1" stop-color="#b3152f"/></linearGradient><linearGradient id="calp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dce6e4"/></linearGradient><linearGradient id="calm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f8f7"/><stop offset="1" stop-color="#7d9a96"/></linearGradient></defs><g stroke="none"><ellipse cx="24" cy="44.5" rx="19" ry="2.5" fill="#063533" opacity=".18"/><rect x="4" y="9" width="40" height="35" rx="6" fill="#a9bdba"/><rect x="4" y="7" width="40" height="35" rx="6" fill="url(#calp)"/><path d="M4 18v-5a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v5z" fill="url(#calr)"/><rect x="4" y="18" width="40" height="1.5" fill="#063533" opacity=".14"/><rect x="13" y="3" width="4" height="10" rx="2" fill="url(#calm)"/><rect x="31" y="3" width="4" height="10" rx="2" fill="url(#calm)"/>${w ? `<text x="24" y="36" text-anchor="middle" textLength="31" lengthAdjust="spacingAndGlyphs" style="font:700 15px Sora,sans-serif;fill:#063533">${by3(w).slice(0, 3).toUpperCase()}</text>` : [24, 32].flatMap((y) => [10, 18, 26, 34].map((x) => `<rect x="${x}" y="${y}" width="5" height="5" rx="1.2" fill="${x === 26 && y === 32 ? "#cc203b" : "#8fb8b3"}"/>`)).join("")}</g></svg>`;
    const gcard = (g, n) => {
      const m = by[g.marker],
        w = g.test_again_weeks,
        x = n > 0;
      return `<article class="gl${x ? " shut" : ""}"><div class="gh"><span class="gp" data-gp="${g.id}">${goalPic(g.id)}</span><h3>${g.title}${m && g.aim !== null ? `<small class="mini">${m.short} ${esc(m.val)} now, ${w ? "aim for" : "lab range"} ${nice(g.aim)}</small>` : ""}</h3><button class="fd" data-fold aria-expanded="${!x}" aria-label="${x ? "Show" : "Hide"} ${g.title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>${m && g.aim !== null ? `<div class="aim"><p><small>${m.short} now</small><b>${esc(m.val)}</b></p><i aria-hidden="true"></i><p class="to"><small>${w ? "Aim for" : "Lab range"}</small><b>${nice(g.aim)}</b><span>${g.aim_side}</span></p></div>` : ""}<div class="sts">${g.steps.map((z) => `<div class="tk1"><i aria-hidden="true">→</i><span>${z.do}<small>${z.why}</small></span></div>`).join("")}</div><p class="ck1">${calPic(w)}<span>${w ? `Test again in <b>${by3(w)}</b>` : g.id === "keep" ? "Test again at your <b>yearly check</b>" : "Test again <b>when your doctor says</b>"}</span></p></article>`;
    };
    const G = goals.map(gcard),
      box = (ic, h, body, c = "") => `<div class="${c}"><div class="h">${pic(ic)}<h3>${h}</h3></div>${body}</div>`;
    const later = [
      ...ADV().later.map((t) => t.replace(/^(Bring|Settle|Lift|Confirm|Recheck) your /, "").replace(/ (up|down)$/, "")),
      ...(real.some((f) => f.id === "urine") ? ["your urine sample"] : []),
      ...(nb ? [`your ${nb} borderline result${nb > 1 ? "s" : ""}`] : []),
    ];
    $("#nxp").textContent = R.first.length
      ? "Food and habits can wait until a doctor has looked at this"
      : goals[0]?.id === "keep"
        ? "Your results look good. This keeps them that way"
        : goals.length > 1
          ? `Your ${goals.length} goals, most important first`
          : "One goal to work on";
    $("#dn").className = R.first.length ? "dn v2" : "gls n" + goals.length;
    $("#dn").innerHTML = R.first.length
      ? box(
          "obj-steth",
          "See a doctor today",
          `<ul class="w">${why
            .filter((z) => z[0].first)
            .map((z) => {
              const ts = miss(z[0]);
              return `<li><b>${lab(z[0])}:</b> ${z[1]}${ts.length ? `<small>Ask about: ${low1(ts[0].split(",")[0])}</small>` : ""}</li>`;
            })
            .join("")}</ul>`,
          "dd",
        ) + box("obj-report", "Take with you", `<ul class="w"><li>This report</li><li>A list of your medicines and supplements</li></ul>`)
      : G.join("");
    // One doctor line for everything, only for results that can need more than food and habits
    const need = ADV().doctor_line.map((i) => by[i]);
    $("#docl").hidden = !need.length;
    $("#docl").innerHTML = need.length
      ? `${pic("obj-steth")}<p><b>One doctor visit is worth it here</b><span>${need.map((m) => chip(m.id, 1)).join(" ")} can need more than food and habits</span></p>`
      : "";
    const own = R.key === "own";
    $("#pdf").hidden = $("#forget").hidden = !own;
    if (own) $("#pdf").href = `${API}/reports/${R.view.id}/summary.pdf`;
    $("#ltr").innerHTML = !R.first.length && later.length ? `<b>At your next test,</b> also look at ${and(later)}` : "";
  };
  const todo = () => asks().filter((q) => !told(q)).length;
  const ways = () => {
    const g = NEED.map((n) => [n[0], n[1].some((i) => by[i])]),
      miss = g.filter((z) => !z[1]).map((z) => z[0].toLowerCase()),
      n = todo();
    return `<div class="two2"><div>${pic("obj-report")}<h3>Use this report</h3><p>Don't stop at these numbers<br>Find out your Bio-Age and where your health is heading towards</p><p><b>${!n ? "Just finish your answers to get your Bio-AI" : n === asks().length ? "Tell us about your food, sleep, movement, health history and body measurements to get your Bio-AI" : "Pick up where you left off and complete your lifestyle picture to get your Bio-AI"}</b></p>${miss.length ? `<p class="fnote">This report has no ${miss.join(", ").replace(/, ([^,]*)$/, " or $1")} result, so your Bio-AI may need a fresh test.</p>` : ""}<button class="btn" data-go="lifestyle">${n < asks().length && n ? "Carry on" : "Start my Bio-AI"}</button></div><div>${pic("obj-vial")}<h3>Take a fresh test</h3><p>If your blood report is older than 3 months, or some tests are missing, SuperShyft does the blood test, then you answer the same questions.</p><a class="btn" href="https://app.supershyft.com" target="_blank" rel="noopener">See test options</a></div></div>`;
  };
  const half = () => {
    $("#s-half").hidden = !!R.first.length;
    if (R.first.length) return;
    $("#hcta").innerHTML =
      `<h2>Your blood tells one story.<br><span style="display:inline-block;margin-top:.4em;color:#ffe2b5">Your lifestyle completes the picture.</span></h2><p class="soft" style="margin-top:14px;font-size:20px">Understand how your everyday habits and blood markers come together to reveal a broader picture of your health.</p>${done() ? `<div class="acts go1"><button class="btn" data-go="bioai"><span style="white-space:nowrap">Discover my health patterns&nbsp; <span aria-hidden="true">→</span></span></button></div>` : ways()}<p class="soft sm" style="margin-top:18px">Explore your metabolic health, lifestyle-related factors and potential health risks with <span style="white-space:nowrap">Bio-AI</span>.</p>`;
  };
  const dash = () => {
    head();
    stage();
    parts();
    list();
    plate();
    nextS();
    half();
    dock();
  };
  const eq = () => {};
  const orbit = (el, k, dark) => {
    const c = dark ? "#fff" : "#063533",
      on = Math.round(k * ORBIT.length);
    $(el).innerHTML =
      `<defs><radialGradient id="g${el.slice(1)}"><stop offset="0" stop-color="#cc203b"/><stop offset="1" stop-color="#7d1226"/></radialGradient></defs><g fill="none" stroke="${c}" stroke-opacity=".2"><circle cx="260" cy="260" r="110"/><circle cx="260" cy="260" r="195" stroke-width="1.5"/><circle class="spin" cx="260" cy="260" r="152" stroke-dasharray="3 14" stroke-opacity=".5" stroke-width="3"/></g><circle cx="260" cy="260" r="195" fill="none" stroke="#58b39c" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="${k * 100} 100" transform="rotate(-90 260 260)" ${k ? "" : 'opacity="0"'}/><circle cx="260" cy="260" r="78" fill="url(#g${el.slice(1)})"/><text x="260" y="${k >= 1 ? 254 : 252}" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" style="font-family:Sora">Bio-AI</text><text x="260" y="280" text-anchor="middle" font-size="17" fill="#ffd9df">${k >= 1 ? "Ready to run" : k ? Math.round(k * 100) + "% there" : "Needs your day"}</text>${ORBIT.map(
        (o, i) => {
          const a = ((i * 60 - 90) * Math.PI) / 180,
            x = 260 + 195 * Math.cos(a),
            y = 260 + 195 * Math.sin(a),
            lit = i < on;
          return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="42" fill="${lit ? "#58b39c" : dark ? "#0f4743" : "#e2efee"}"/><svg x="-25" y="-25" width="50" height="50" viewBox="0 0 48 48" style="color:${lit ? "#042624" : c}" class="ic">${I[o[0]]}</svg><text y="61" text-anchor="middle" font-size="17" font-weight="600" fill="${c}" stroke="${dark ? "#07403c" : "#fff"}" stroke-width="6" paint-order="stroke">${o[1]}</text></g>`;
        },
      ).join("")}`;
  };

  // ---------- health questionnaire ----------
  // B holds the answers under Bio-AI's own keys. A is what the thali and the plan need, worked out from B.
  let A = {},
    B = {},
    qi = 0;
  // Asked only when the report says female. If the report does not say, we ask first.
  // Labs write it in many ways: "Sex: Female", "34 Y/F", "F / 34 Yrs", "Mrs. ...". Lines that print a range for each sex are left out, and so is the doctor's name.
  const sexIn = (lines) => {
    const l = lines.filter((z) => !/\b(?:fe)?males?\b\s*[:=-]?\s*(?:[<>]|\d+\.?\d*\s*(?:-|to)\s*\d)/i.test(z)),
      s = (m) => (m ? m[1][0].toLowerCase() : ""),
      one = (r) => {
        for (const z of l) {
          const m = z.match(r);
          if (m) return s(m);
        }
        return "";
      };
    return (
      one(/\b(?:sex|gender)\b.{0,40}?\b(female|male|f|m)\b/i) ||
      one(/\b\d{1,3}\s*(?:y(?:ea)?rs?\b|y\b)[^a-z]{0,12}(?:\d+\s*(?:m|d)[a-z]*[^a-z]{1,6}){0,2}(female|male|f|m)\b/i) ||
      one(/\b\d{1,3}\s*\/\s*(female|male|f|m)\b(?!\/)/i) ||
      one(/\b(female|male|f|m)\s*[\/,|]\s*\d{1,3}\s*(?:y|$)/i) ||
      one(/\b(female|male)\b/i) ||
      ((z) => (/\b(?:mrs|ms|miss|smt|kumari)\b/i.test(z) ? "f" : /\b(?:mr|shri)\b/i.test(z) ? "m" : ""))(
        l
          .filter((z) => !/\b(?:dr|ref|refer\w*|doctor|mbbs|md|path\w*|consult\w*)\b/i.test(z))
          .slice(0, 14)
          .join(" "),
      )
    );
  };
  const sexOf = (rep) =>
    rep.view?.sex
      ? rep.view.sex[0]
      : /\b(woman|female)\b/i.test(rep.who)
        ? "f"
        : /\b(man|male)\b/i.test(rep.who)
          ? "m"
          : rep.key !== "own"
            ? ""
            : (rep.sexIs ??= sexIn((rep.pages || []).slice(0, 2).flatMap((p) => p[1].slice(0, 40))));
  const vis = (s) => s.q.filter((q) => (!q.own || !sexOf(R)) && (!q.show || q.show(B))),
    screens = () => FORM.filter((s) => !s.women || (sexOf(R) || B.sex) === "f"),
    asks = () =>
      screens()
        .flatMap(vis)
        .filter((q) => !q.opt);
  // Measurements: typed, never filled in for the person, and checked against what is possible
  const cm = (v) => (v.u === "2" ? (+v.v * 12 + +(v.i || 0)) * 2.54 : +v.v),
    numOk = (q) => {
      const v = B[q.k],
        u = v && q.num.find((z) => z[0] === v.u);
      if (!v || !v.v || isNaN(v.v) || (v.u === "2" && (isNaN(v.i || 0) || +(v.i || 0) >= 12 || +v.v % 1))) return false;
      const n = q.k === "height" ? cm(v) : +v.v;
      return n >= u[2] && n <= u[3];
    };
  const bpOk = (v) => v === "skip" || (!!v && +v.s >= 70 && +v.s <= 260 && +v.d >= 40 && +v.d <= 160 && +v.s > +v.d);
  const told = (q) =>
      q.num
        ? numOk(q) || (!!q.opt && !B[q.k]?.v)
        : q.bp
          ? bpOk(B[q.k])
          : q.text
            ? !!(B[q.k] || "").trim()
            : q.multi
              ? !!B[q.k]?.length
              : B[q.k] !== undefined,
    full = (s) => vis(s).every(told),
    done = () => screens().every(full);
  const sync = () => {
    for (const q of FORM.flatMap((s) => s.q)) if (q.show && !q.show(B)) delete B[q.k]; // an answer that no longer applies is dropped
    if (B.diagnosed_diseases_medications) {
      B.diagnosed_diseases_medications = B.diagnosed_diseases_medications.filter((v) => v === "none" || B.diagnosed_diseases.includes(v));
      if (!B.diagnosed_diseases_medications.length) delete B.diagnosed_diseases_medications;
    }
    A = {};
    const d = B.diet_preference,
      c = B.caffeine_frequency,
      sweet = [B.dessert_frequency, B.baked_goods_frequency].filter(Boolean),
      m = B.physical_activity_frequency,
      al = B.alcohol_frequency,
      sm = B.tobacco_frequency;
    if (d) A.diet = { 0: "veg", 5: "veg", 2: "egg", 3: "egg" }[d] || "non";
    if (c === "0") A.chai = "no";
    if (c === "2") A.chai = "lots";
    if (sweet.length) A.junk = sweet.includes("1") ? "high" : sweet.includes("2") ? "mid" : "low";
    if (m) A.move = m === "5" ? "low" : m === "1" ? "mid" : "high";
    if (al && sm) A.subs = al > "1" ? (sm > "1" ? "both" : "drink") : sm > "1" ? "smoke" : "no";
  };
  // What Bio-AI receives: only its own keys. Questions a person skipped, or was never asked, are left out.
  const bioAnswers = () =>
    Object.fromEntries(
      screens()
        .flatMap(vis)
        .filter((q) => q.k !== "sex" && told(q) && B[q.k] !== undefined && ![].concat(B[q.k]).includes("skip") && !(q.num && !B[q.k].v))
        .flatMap((q) =>
          q.bp
            ? [
                ["systolic_blood_pressure", { value: +B[q.k].s, unit: "0" }],
                ["diastolic_blood_pressure", { value: +B[q.k].d, unit: "0" }],
              ]
            : [
                [
                  q.k,
                  q.num
                    ? { value: Math.round((q.k === "height" ? cm(B[q.k]) : +B[q.k].v) * 10) / 10, unit: q.k === "height" ? "0" : B[q.k].u }
                    : B[q.k],
                ],
              ],
        ),
    );
  // The living body beside the questions lights up from the head down, and acts out the question being answered.
  const Live = Living(
      $("#qbody"),
      (k) => B[k],
      (s) => ($("#qcap").textContent = s),
      assets,
    ),
    playT = () => ($("#qplay").textContent = Live.on ? "Pause animation" : "Play animation");
  playT();
  $("#qplay").addEventListener(
    "click",
    () => {
      Live.toggle();
      playT();
    },
    { signal: life.signal },
  );
  const fillBody = () => {
    Scene.stop();
    Live.body(isF());
    Live.screen(
      vis(screens()[qi]).map((q) => q.k),
      0.5 + (asks().filter(told).length / asks().length) * 0.5,
    );
  };
  // A chosen answer flies from its button into the part of the body it is about
  const flyIn = (from, k, v) => {
    Live.pick(k);
    if (!Live.on) return;
    const [x, y] = Live.at(k, v),
      a = from.left + from.width / 2,
      c = from.top + from.height / 2;
    if (y < 60 || y > innerHeight) return Live.hit(k, v);
    const e = document.createElement("i");
    e.className = "qfly";
    e.setAttribute("aria-hidden", "true");
    root.append(e);
    const up = Math.min(c, y) - 90,
      F = Array.from({ length: 13 }, (_, i) => {
        const q = i / 12,
          w = 1 - q;
        return {
          transform: `translate(${w * w * a + (2 * w * q * (a + x)) / 2 + q * q * x}px,${w * w * c + 2 * w * q * up + q * q * y}px) scale(${1 - q * 0.7})`,
        };
      });
    const go = e.animate(F, { duration: 620, easing: "ease-in", fill: "forwards" });
    go.onfinish = go.oncancel = () => {
      e.remove();
      Live.hit(k, v);
    };
  };
  const box = (k, f, v, l, w) =>
    `<span class="nb"><input class="qt nm1" inputmode="decimal" autocomplete="off" maxlength="5" id="n-${k}-${f}" data-n="${k}" data-box="${f}" value="${esc(v ?? "")}" aria-label="${w}"><small>${l}</small></span>`;
  const warn = (q) => {
    const v = B[q.k];
    if (q.bp) {
      if (!v || v === "skip" || !v.s || !v.d) return "";
      if (!bpOk(v)) return "Please check these two numbers. The first one is the bigger one";
      return +v.s >= 180 || +v.d >= 120
        ? "This is very high. Sit quietly for 5 minutes and check again. If it stays this high, see a doctor today. With chest pain, trouble breathing, weakness or trouble speaking, call 112 now."
        : "";
    }
    return v?.v && !numOk(q) ? `Please check this number. It does not look right in ${q.num.find((z) => z[0] === v.u)[1]}` : "";
  };
  const askN = (q) => {
    const v = B[q.k],
      u = v?.u || q.num?.[0][0];
    return `<div class="qg nq" role="group" aria-labelledby="h-${q.k}"><p class="qh1" id="h-${q.k}">${q.h}${q.tip ? `<small>${q.tip}</small>` : ""}</p><div class="nr1">${q.bp ? (v === "skip" ? "" : box(q.k, "s", v?.s, "upper", "Upper number, systolic") + box(q.k, "d", v?.d, "lower", "Lower number, diastolic")) + `<button class="us" data-bp aria-pressed="${v === "skip"}">I do not know it</button>` : box(q.k, "v", v?.v, u === "2" ? "ft" : q.num.find((z) => z[0] === u)[1], u === "2" ? "Height, feet" : q.h) + (u === "2" ? box(q.k, "i", v?.i, "in", "Height, inches") : "") + (q.num.length > 1 ? `<span class="ug" role="group" aria-label="Unit">${q.num.map((z) => `<button class="us" data-u="${q.k}" data-v="${z[0]}" aria-pressed="${z[0] === u}">${z[1]}</button>`).join("")}</span>` : "")}</div><p class="nw" id="w-${q.k}" role="alert">${warn(q)}</p></div>`;
  };
  const setUnit = (k, to) => {
    const q = screens()[qi].q.find((z) => z.k === k),
      v = B[k] || { u: q.num[0][0] };
    if (v.u === to) return;
    const ok = numOk(q),
      r = (x) => String(Math.round(x * 10) / 10);
    let n = { v: "", u: to };
    if (ok && k === "height") {
      const c = cm(v),
        t = Math.round(c / 2.54);
      n = to === "2" ? { v: String(Math.floor(t / 12)), i: String(t % 12), u: to } : { v: String(Math.round(c)), u: to };
    } else if (ok) n.v = r(k === "weight" ? (to === "1" ? v.v * 2.20462 : v.v / 2.20462) : to === "1" ? v.v / 2.54 : v.v * 2.54);
    B[k] = n;
    quiz();
    $(`[data-u="${k}"][data-v="${to}"]`).focus({ preventScroll: true });
  };
  const ask1 = (q) => {
    if (q.num || q.bp) return askN(q);
    const v = B[q.k],
      id = "h-" + q.k;
    if (q.text)
      return `<div class="qg"><label class="qh1" for="t-${q.k}">${q.h}</label><input class="qt" id="t-${q.k}" data-t="${q.k}" maxlength="50" autocomplete="off" value="${esc(v || "")}"></div>`;
    const o = typeof q.o === "function" ? q.o(B) : q.o,
      rich = o.some((x) => x[2] && !I[x[2]]),
      pics = o.some((x) => I[x[2]]);
    return `<div class="qg" role="group" aria-labelledby="${id}"><p class="qh1" id="${id}">${q.h}</p><div class="${rich ? "opts lst" : pics ? "opts pcs9" : "pills"}">${o.map((x) => `<button data-b="${q.k}" data-v="${x[0]}" aria-pressed="${q.multi ? (v || []).includes(x[0]) : v === x[0]}">${pics ? icon(x[2]) : ""}${rich ? `<span><b>${x[1]}</b>${x[2]}</span>` : x[1]}</button>`).join("")}</div></div>`;
  };
  const quizNav = () => {
    const S = screens(),
      s = S[qi],
      ok = full(s);
    $("#qn").innerHTML =
      `${qi ? '<button class="btn alt" data-prev>Back</button>' : ""}<button class="btn" data-next ${ok ? "" : "disabled"}>${qi === S.length - 1 ? "See my Bio-AI" : "Next"}</button>`;
  };
  const quiz = (focus) => {
    const S = screens();
    qi = Math.min(qi, S.length - 1);
    const s = S[qi],
      all = asks(),
      n = all.filter(told).length;
    $("#prog").innerHTML = S.map((_, i) => `<i class="${i <= qi ? "on" : ""}"></i>`).join("");
    $("#qq").textContent = s.t;
    $("#qo").innerHTML = (s.s ? `<p class="soft" style="margin-top:10px;font-size:17px">${s.s}</p>` : "") + vis(s).map(ask1).join("");
    quizNav();
    $("#qpc").textContent = Math.round(50 + (n / all.length) * 50) + "%";
    $("#qs").textContent = n ? "of your picture" : "of your picture so far";
    if (cur === "lifestyle") fillBody();
    if (focus) {
      window.scrollTo(0, 0);
      $("#qq").focus({ preventScroll: true });
    }
  };
  const pickB = (b) => {
    const k = b.dataset.b,
      v = b.dataset.v,
      s = screens()[qi],
      q = s.q.find((z) => z.k === k),
      only = ["none", "skip"];
    if (q.multi) {
      const o = B[k] || [],
        w = only.includes(v)
          ? o.includes(v)
            ? []
            : [v]
          : o.includes(v)
            ? o.filter((x) => x !== v)
            : [...o.filter((x) => !only.includes(x)), v];
      if (w.length) B[k] = w;
      else delete B[k];
    } else B[k] = v;
    if (k === "sex") {
      stage();
      Live.body(isF());
    }
    if (k === "diet_preference" && ["0", "5"].includes(v) && B.red_meat_frequency === undefined) B.red_meat_frequency = "5"; // shown as chosen, and can be changed
    const from = b.getBoundingClientRect();
    sync();
    quiz();
    $(`[data-b="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true });
    if ([].concat(B[k] ?? []).includes(v)) flyIn(from, k, v);
    else Live.pick(k);
  };
  $("#qo").addEventListener(
    "input",
    (e) => {
      const d = e.target.dataset,
        q = d.n && screens()[qi].q.find((z) => z.k === d.n);
      if (!q) return;
      const cl = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
      if (cl !== e.target.value) e.target.value = cl;
      const o = B[d.n];
      B[d.n] = { ...(o && o !== "skip" ? o : q.num ? { u: q.num[0][0] } : {}), [d.box]: e.target.value };
      $("#w-" + d.n).textContent = "";
      quizNav();
    },
    { signal: life.signal },
  );
  $("#qo").addEventListener(
    "focusin",
    (e) => {
      if (e.target.dataset.n) Live.pick(e.target.dataset.n);
    },
    { signal: life.signal },
  );
  $("#qo").addEventListener(
    "change",
    (e) => {
      const d = e.target.dataset;
      if (d.n) $("#w-" + d.n).textContent = warn(screens()[qi].q.find((z) => z.k === d.n));
    },
    { signal: life.signal },
  );
  $("#qo").addEventListener(
    "input",
    (e) => {
      const k = e.target.dataset.t;
      if (!k) return;
      B[k] = e.target.value;
      quizNav();
    },
    { signal: life.signal },
  );
  const next = () => {
    const S = screens();
    if (!full(S[qi])) return;
    if (qi < S.length - 1) {
      qi++;
      return quiz(1);
    }
    const i = S.findIndex((s) => !full(s));
    if (i >= 0) {
      qi = i;
      return quiz(1);
    }
    sync();
    dietF = A.diet || dietF;
    plate();
    nextS();
    advise();
    go("bioai");
  };

  // ---------- lifestyle and blood together ----------
  const linkRows = (a) =>
    a
      .map(
        (l) =>
          `<div class="linkr"><div class="hb">${icon(l[2])}${l[3]}</div><div class="ln" aria-hidden="true"></div><div class="rs"><div class="chips">${l[4].map((i) => chip(i, 1)).join("")}</div><p>${l[5]}</p></div></div>`,
      )
      .join("");
  // The body with this person's results glowing on it, joined to each other and to their habits
  const bodyPic = () => {
    bodySpots();
    const S = 0.43,
      X = 320 - 416 * S,
      Y0 = 10,
      at = Object.fromEntries(SPOTS.map((s) => [s[0], [X + s[1] * S, Y0 + s[2] * S]])),
      has = (i) => sysM(i).length,
      col = (i) => (outs(i) ? "#ff5a72" : nears(i).length ? "#ffb84d" : "#7fe0d6");
    const join = [
        ["thyroid", "heart"],
        ["inflam", "heart"],
        ["heart", "liver"],
        ["liver", "sugar"],
        ["sugar", "kidney"],
        ["liver", "blood"],
        ["kidney", "vitamins"],
      ].filter((p) => p.every(has)),
      curve = (a, b, k = 0) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + k} ${(a[1] + b[1]) / 2 - 14} ${b[0]} ${b[1]}`;
    const hab = [
      [myFood(), "Food", 78, 120, "liver"],
      ["obj-dumbbell", "Movement", 78, 300, "blood"],
      ["obj-pillow", "Sleep", 562, 120, "thyroid"],
      ["obj-brain", "Stress", 562, 300, "heart"],
    ];
    return `<svg class="bp" viewBox="0 0 640 470" role="img" aria-label="A body with your blood results glowing on it, joined to food, movement, sleep and stress"><defs><radialGradient id="bpg" cy=".42"><stop offset="0" stop-color="#17736b"/><stop offset=".55" stop-color="#0a4541"/><stop offset="1" stop-color="#021a18"/></radialGradient><linearGradient id="bpf" x1="0" y1="0" x2="0" y2="1"><stop offset=".74" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="bpm" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="470"><rect width="640" height="470" fill="url(#bpf)"/></mask></defs><rect width="640" height="470" fill="url(#bpg)"/>
  ${hab.map((h, i) => `<path class="ln2" d="${curve([h[2] + (h[2] < 320 ? 30 : -30), h[3]], at[h[4]], h[2] < 320 ? -10 : 10)}" stroke="#ffcf87" stroke-opacity=".75"/><path class="bm" style="animation-delay:${i * 0.8}s" pathLength="100" d="${curve([h[2] + (h[2] < 320 ? 30 : -30), h[3]], at[h[4]], h[2] < 320 ? -10 : 10)}" stroke="#fff3d6"/>`).join("")}
  <image href="${assets}/img/${figPic()}.webp" x="${X}" y="${Y0}" width="${832 * S}" height="${1300 * S}" mask="url(#bpm)"/>
  ${join.map((p) => `<path class="ln2" d="${curve(at[p[0]], at[p[1]])}" stroke="#a9f0e8"/>`).join("")}
  ${SPOTS.filter((s) => has(s[0]))
    .map(
      (s, i) =>
        `<g><circle class="gl2" style="animation-delay:${i * 0.25}s" cx="${at[s[0]][0]}" cy="${at[s[0]][1]}" r="${outs(s[0]) ? 19 : 13}" fill="${col(s[0])}"/><circle cx="${at[s[0]][0]}" cy="${at[s[0]][1]}" r="${outs(s[0]) ? 7.5 : 5.5}" fill="${col(s[0])}" stroke="#fff" stroke-width="2"/></g>`,
    )
    .join("")}
  ${hab.map((h) => `<g><circle cx="${h[2]}" cy="${h[3]}" r="36" fill="#eef5f3" stroke="#ffcf87" stroke-width="1.5"/><image href="${assets}/img/${h[0]}.webp" x="${h[2] - 26}" y="${h[3] - 26}" width="52" height="52"/><text x="${h[2]}" y="${h[3] + 58}" text-anchor="middle" font-size="17" font-weight="600" fill="#fff">${h[1]}</text></g>`).join("")}</svg>`;
  };
  const bio = () => {
    plate();
    if (R.first.length) {
      $("#bio").innerHTML =
        `<section class="dk see"><div class="wrap band"><h1>See a doctor first.</h1><p class="soft" style="font-size:20px;margin-top:16px;max-width:40ch">Some results in this report are far outside the range. Bio-AI can wait until a doctor has looked at them.</p><div class="acts"><button class="btn" data-jump="next">What to do now</button></div></div></section>`;
      return;
    }
    const risks = NINE.filter((n) => !n[3] || (sexOf(R) || B.sex) === n[3]);
    const areas = `<section class="lid"><div class="wrap band"><h2>Health risks worth knowing early</h2><p class="soft" style="margin-top:8px;font-size:17px;max-width:60ch">Bio-AI gives each one a score from 0 to 100, in one of four bands</p><div class="nine${risks.length === 10 ? " ten" : ""}">${risks.map((n) => `<div><img src="${assets}/img/${n[0]}.webp" alt="" width="256" height="256"><span>${n[1]}<small>${n[2]}</small></span></div>`).join("")}</div><div class="bands"><span style="border-color:#58b39c">Healthy</span><span style="border-color:#ffc56e">Increased risk</span><span style="border-color:#ff8b6b">High risk</span><span style="border-color:#cc203b">Very high risk</span></div><p class="soft" style="margin-top:22px">The score shows where to look first. It is not a diagnosis, and 75 does not mean a 75% chance of disease.</p></div></section>`;
    const top = (low) =>
      `<section class="dk bh"><div class="wrap"><div class="bt"><div><h1 style="color:#ffe2b5">Let's connect the dots in your health.</h1><p class="b1">Your blood results tell one part of the story. Your everyday habits reveal more.</p><p class="b2">Bring your blood markers and lifestyle together to explore your health patterns, potential risks and what deserves attention.</p></div>${bodyPic()}</div><hr><h2 class="b3h">Here's what you'll discover</h2><div class="dis">${[
        ["obj-dna", "Health patterns", "How your health markers connect."],
        ["obj-hourglass", "Your Bio-Age", "Explore your biological age estimate."],
        ["obj-target", "Next steps", "Know where to focus first."],
      ]
        .map((z) => `<div>${pic(z[0])}<b>${z[1]}</b><span>${z[2]}</span></div>`)
        .join("")}</div>${low}</div></section>`;
    if (!done()) {
      $("#bio").innerHTML = top(ways()) + areas;
      return;
    }
    $("#bio").innerHTML =
      top(
        `<p style="margin-top:26px;font-size:20px">Your answers are ready. Let's bring everything together.</p><div class="acts" style="margin-top:14px"><a class="btn" href="https://app.supershyft.com" target="_blank" rel="noopener"><span style="white-space:nowrap">Explore my health profile&nbsp; <span aria-hidden="true">→</span></span></a><button class="btn alt" data-go="lifestyle" data-redo>Change my answers</button></div><p class="soft sm" style="margin-top:14px;max-width:70ch">Opens the SuperShyft app. This prototype is not connected to it yet, so your report and answers are not sent.</p>`,
      ) + `${areas}`;
  };

  // ---------- chat ----------
  // Answers come from the results that were read and from written rules, never from a live model here.
  const V = (i) => (by[i] ? `{${i}}` : ""),
    fill = (p) => p.replace(/\{(\w+)\}/g, (_, i) => chip(i, 1));
  const ansM = (m) => {
    const dd = off.includes(m) && deepOf(m);
    if (dd) {
      const f = story(m.id);
      return {
        rep: [
          `Your ${m.short} is ${esc(m.val)}${m.unit === "%" ? "%" : m.unit ? " " + m.unit : ""}. ${far(m).replace(/^.*?\. /, "")} ${V(m.id)}`,
        ],
        gen: [
          `<b>What it is:</b> ${esc(what(m))}`,
          `<b>What you may notice:</b> ${dd.f.map((z) => low1(z[1])).join(", ")}. ${esc(dirT(m) || dd.n)}`,
          `<b>What you can do:</b> ${actions(m, f)
            .map((a) => a.h)
            .join(", ")}.`,
        ],
        fu: [!f.first && f.id !== "other" && "What should I eat?", "What should I ask my doctor?"],
      };
    }
    const x = info(m.id),
      f = story(m.id);
    return {
      rep: [
        `Your ${m.short} is ${esc(m.val)}${m.unit === "%" ? "%" : m.unit ? " " + m.unit : ""}. ${m.st === "none" ? "The lab printed no range for it." : `${range(m)} is what this lab expects.`} ${V(m.id)}`,
        meaning(m),
      ],
      gen: [`${x[0]} ${x[1]}`, `Things that can move it: ${x[2].join(", ").replace(/, ([^,]*)$/, " and $1")}.`],
      fu: [f && f.id !== "other" && !f.first && "What should I eat?", "What should I ask my doctor?"],
    };
  };
  const ansS = (f) => {
    const t = T[f.id];
    return {
      rep: [`${title(f)}.`, f.ids.map(V).join(" ")],
      gen: [t.say, `<b>${f.first ? "What to do" : "What helps"}:</b> ${t.help.map((h) => h[1]).join(", ")}.`, t.know],
      fu: ["What should I ask my doctor?", R.F.length > 1 && "What should I look at first?"],
    };
  };
  const RULES = [
    [
      /chest pain|can.?t breathe|cannot breathe|breathless at rest|faint|passed out|unconscious|stroke|heavy bleeding|vomiting blood|black stool|blood in (my )?stool/,
      () => ({
        urgent:
          "What you describe can need urgent care, whatever this report says. Please call 112 or go to the nearest emergency department now. If someone is with you, tell them.",
      }),
    ],
    [
      /suicid|kill myself|end my life|self.?harm|want to die/,
      () => ({
        urgent:
          "I am really sorry you are feeling this way. You deserve support right now, from a person. In India you can call Tele-MANAS on 14416 at any time. If you are in immediate danger, call 112, or go to someone you trust and stay with them.",
      }),
    ],
    [
      /medicine|tablet|statin|metformin|dose|dosage|supplement|sachet|capsule|injection|how much (iron|vitamin|b12)|should i take|prescri/,
      () => ({
        rep: [
          "I can't recommend a medicine, supplement or dose. A doctor decides that with your history in front of them.",
          R.F.slice(0, 3)
            .map((f) => V(f.ids[0]))
            .join(" "),
        ],
        gen: [
          "Taking iron without needing it can cause harm, and very high doses of vitamin D can too. Take a list of everything you already use to your visit.",
        ],
        fu: ["What should I eat?", "What should I ask my doctor?"],
      }),
    ],
    [
      /ask (my |the |a )?doctor|discuss|tell my doctor|which doctor|see a doctor|specialist|questions for/,
      () => ({
        rep: [
          R.first.length ? "Please see a doctor today. Start with these:" : "Take these to a general physician:",
          R.F.map((f) => `<b>${T[f.id].name}.</b> ${T[f.id].ask}`).join("<br>"),
        ],
        gen: ["Mention your symptoms, family history and medicines."],
        fu: ["What should I look at first?"],
      }),
    ],
    [
      /urgent|emergency|serious|danger|worried|scared|panic|first|attention|important|abnormal|out(side)? (of )?range|main|summar|overall|priorit|wrong/,
      () =>
        R.first.length
          ? {
              rep: [
                `${NW[R.first.length]} results are far outside the range. Please show them to a doctor today.`,
                R.first.map((m) => V(m.id)).join(" "),
              ],
              gen: ["Call 112 for yellow eyes with confusion, heavy sleepiness, trouble breathing or fainting."],
              fu: ["What should I ask my doctor?"],
            }
          : {
              rep: [
                R.F.length
                  ? `Start with ${T[R.F[0].id].name}. ${off.length} results are outside range, and they tell ${NW[R.F.length].toLowerCase()} stor${R.F.length > 1 ? "ies" : "y"}:`
                  : "Nothing is outside the lab's ranges in this report.",
                R.F.map((f) => `<b>${T[f.id].name}.</b> ${f.ids.slice(0, 3).map(V).join(" ")}`).join("<br>"),
              ],
              gen: ["Nothing here crossed our urgent limits. Symptoms matter more than any report. If you feel very unwell, do not wait."],
              fu: ["What should I eat?", "What should I ask my doctor?", "What is good news here?"],
            },
    ],
    [
      /(do i have|am i|is (this|it)|have i got).*(diabet|an(a)?emi|disease|thyroid|cancer|fatty|heart|deficien|thalass)/,
      () => ({
        rep: [
          "This report cannot give you a diagnosis. That needs a doctor, your symptoms and often a repeat test.",
          R.F.slice(0, 2)
            .map((f) => f.ids.slice(0, 2).map(V).join(" "))
            .join(" "),
        ],
        gen: ["What it can do is show which results deserve a conversation."],
        fu: ["What should I ask my doctor?"],
      }),
    ],
    [
      /good news|reassur|healthy|all clear|\bfine\b|\bokay\b|normal/,
      () => {
        const c = SYS().filter((s) => !outs(s.id));
        return {
          rep: [
            `${cnt("in")} of ${M.length} results are in range.`,
            c.length ? `Every result is in range for: ${c.map((s) => s.name).join(", ")}.` : "",
          ],
          gen: ["That is reassuring for these tests, on that day. No blood report can show that a person is completely healthy."],
          fu: ["What should I look at first?"],
        };
      },
    ],
    [
      /missing|not tested|other tests|more tests|which tests|sleep|stress|lifestyle|bio-?ai/,
      () => ({
        rep: ["Your report has no height, weight, waist, blood pressure, food, movement, sleep, stress or family history."],
        gen: [
          R.first.length
            ? "Your doctor will want to know about these too. Please see them first."
            : "Those are the missing half. Add your day, and Bio-AI reads both together. It gives each health risk a score from 0 to 100. A score is not a diagnosis or a percentage chance.",
        ],
        fu: ["What should I look at first?"],
      }),
    ],
    [
      /\b(diet|foods?|eat|eating|meals?|khana|breakfast|lunch|dinner|snacks?|chai|tea|coffee|eggs?|veg\w*)\b/,
      () => {
        if (R.first.length)
          return {
            rep: ["Food can wait. Some of these results need a doctor first.", R.first.map((m) => V(m.id)).join(" ")],
            fu: ["What should I ask my doctor?"],
          };
        const t = ADV().thali[dietF];
        if (t.stop)
          return {
            rep: ["Please ask your doctor before changing food. These results need care:", t.stop.map((i) => V(i)).join(" ")],
            fu: ["What should I ask my doctor?"],
          };
        const l = [...t.bowls]
          .filter((b) => b.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
        return {
          rep: l.length
            ? [
                "These fit your results best:",
                l
                  .map(
                    (b) =>
                      `${b.pick.name} (${b.pick.helps
                        .slice(0, 2)
                        .map((k) => NEEDN()[k])
                        .join(", ")})`,
                  )
                  .join("<br>"),
              ]
            : ["None of your results point to a special food. A balanced everyday plate is enough."],
          gen: ["Go easy on: " + t.go_easy.map((z) => low1(z.name)).join(", ") + ". See Your daily plate on BloodBoard for all of them."],
          fu: ["What should I ask my doctor?"],
        };
      },
    ],
  ];
  const WORD = TESTS.filter((t) => t.specimen !== "urine").map((t) => [
    t.key,
    new RegExp("(?<![a-z0-9])(?:" + NAME_RX[t.key] + "|" + t.short.toLowerCase().replace(/[()]/g, "") + ")(?![a-z0-9])", "i"),
  ]);
  const answer = (t) => {
    const q = t.toLowerCase();
    for (const r of RULES.slice(0, 3)) if (r[0].test(q)) return r[1]();
    const sk = [
        ["iron", /\biron\b|an(a)?emia/],
        ["b12", /b ?12/],
        ["vitd", /vitamin d\b|vit d\b/],
        ["sugar", /sugar|diabet|glucose/],
        ["lipid", /cholesterol|lipid/],
        ["liver", /liver/],
        ["thyroid", /thyroid/],
        ["urine", /urine/],
      ].find((s) => s[1].test(q)),
      m = WORD.filter((w) => by[w[0]] && w[1].test(q))
        .map((w) => [by[w[0]], q.match(w[1])[0].length])
        .sort((a, b) => b[1] - a[1])[0]?.[0];
    if (/do i have|have i got/.test(q)) return RULES[5][1]();
    const f = sk && R.F.find((z) => z.id === sk[0]);
    if (f && !(m && m.id !== "iron" && m.id !== f.id && m.short.length > 3 && q.includes(m.short.toLowerCase()))) return ansS(f);
    if (m) return ansM(m);
    const xm = R.extra.find(
      (z) =>
        z.name.length > 2 &&
        z.name
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length > 2)
          .some((w) => q.split(/[^a-z0-9]+/).includes(w)),
    );
    if (xm)
      return {
        rep: [`Your ${esc(xm.name)} is ${esc(xm.val)} ${xm.unit}. ${range(xm)}. ${ST[xm.st]}.`],
        gen: ["We do not explain this test yet. Your doctor can tell you what it means for you."],
        fu: ["What should I ask my doctor?"],
      };
    if (sk) {
      const id = { iron: "blood", b12: "vitamins", vitd: "vitamins", lipid: "heart", urine: "kidney" }[sk[0]] || sk[0],
        a = sysM(id).filter((z) => id !== "kidney" || z.urine);
      if (a.length)
        return {
          rep: [
            a.some((z) => off.includes(z)) ? "Here is what this report has on that." : "Nothing is outside range here.",
            a
              .slice(0, 5)
              .map((z) => V(z.id))
              .join(" "),
          ],
          fu: ["What should I look at first?"],
        };
      return { rep: ["This report has no result for that."], fu: ["What should I look at first?"] };
    }
    for (const r of RULES) if (r[0].test(q)) return r[1]();
    return {
      miss: 1,
      rep: ["I could not match that to a result in this report. It does not use up a question."],
      gen: ["Try the name of a test, such as haemoglobin, or one of these."],
      fu: ["What should I look at first?", "What should I eat?", "What should I ask my doctor?"],
    };
  };
  const FREE = REPORTS[0].view.free_questions;
  let hist = [],
    okd = false,
    pend = "",
    busy = 0;
  const orb = (c = "") =>
    `<span class="orb ${c}" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 48 48"><path d="M24 7c1.8 10.6 6.4 15.2 17 17-10.6 1.8-15.2 6.4-17 17-1.8-10.6-6.4-15.2-17-17 10.6-1.8 15.2-6.4 17-17Z" fill="#fff"/><circle cx="38" cy="11" r="3" fill="#ff9aa5"/></svg></span>`;
  const talk = (h, c = "") => `<div class="curow ${c}">${orb("sm")}<div class="an">${h}</div></div>`;
  const mine = (t) => `<div class="me">${esc(t)}</div>`;
  const reply = (t) => {
    const a = answer(t);
    return talk(
      `${
        a.urgent
          ? `<div class="urgent"><p>${a.urgent}</p></div>`
          : `<div class="rep"><h4>From your report</h4>${a.rep
              .filter(Boolean)
              .map((p) => `<p>${fill(p)}</p>`)
              .join(
                "",
              )}</div>${a.gen ? `<div class="gen"><h4>Good to know</h4>${a.gen.map((p) => `<p>${fill(p)}</p>`).join("")}</div>` : ""}`
      }${
        a.fu
          ? `<div class="fu">${a.fu
              .filter(Boolean)
              .map((f) => `<button data-q="${esc(f)}">${esc(f)}</button>`)
              .join("")}</div>`
          : ""
      }`,
    );
  };
  const free = (t) => {
    const a = answer(t);
    return a.urgent || a.miss;
  };
  // For a person's own report the engine keeps the count, so a reload does not reset it
  const used = () => (R.key === "own" ? R.view.asked : hist.filter((h) => !free(h)).length);
  const left = () => {
    const all = R.view.free_questions ?? FREE,
      n = Math.max(0, all - used());
    $("#left").innerHTML =
      `<span class="dots4" aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span><b>${n ? `${n} free question${n > 1 ? "s" : ""} left` : "Free questions used"}</b>`;
  };
  const put = (h, to) => {
    $("#log").insertAdjacentHTML("beforeend", h);
    const e = to || $("#log").lastElementChild;
    frame(() => e.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }));
  };
  const wall = () => {
    $("#wall")?.remove();
    put(
      talk(
        `<div class="cbox" id="wall"><h3>That was your last free question</h3><p>Sign in with your phone number to keep talking to CURA</p><div class="cbtn"><button class="btn" data-cu="phone">Continue with phone number</button>${R.first.length ? "" : `<button class="btn alt" data-go="bioai">See what Bio-AI adds</button>`}</div><p class="soft sm" id="walln" role="status"></p></div>`,
      ),
    );
  };
  const model = (a) =>
    talk(
      `<div class="rep"><h4>From your checked results</h4><p>${esc(a.answer)}</p><div class="chips" style="margin-top:10px">${a.used.map((i) => chip(i, 1)).join("")}</div></div><p class="soft sm" style="margin-top:12px">Written by MedGemma from your checked results and our medical library, then checked. It can still be wrong, so ask your doctor before acting on it.</p>`,
    );
  const tell = async (t) => {
    hist.push(t);
    $("#hello").hidden = true;
    const me = $$(".me").at(-1),
      r0 = R;
    busy++;
    $("#log").insertAdjacentHTML("beforeend", talk(`<p class="think" role="status">Reading your results<i></i><i></i><i></i></p>`, "wait"));
    const w = $("#log").lastElementChild,
      own = R.key === "own",
      urg = answer(t).urgent;
    const [a] = await Promise.all([
      own && !urg
        ? fetch(`${API}/reports/${R.view.id}/ask`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ question: t.slice(0, 400), consent: okd }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : null,
      new Promise((z) => later(z, calm || urg ? 0 : 900)),
    ]);
    if (!w.isConnected || R !== r0) return;
    if (a) R.view.asked = R.view.free_questions - a.left;
    if (a?.mode === "limit") {
      w.remove();
      left();
      return wall();
    }
    w.outerHTML = a?.mode === "model" ? model(a) : reply(t);
    left();
    me?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    if (!urg && used() >= R.view.free_questions && (own || !free(t)))
      $("#log").insertAdjacentHTML("beforeend", `<p class="soft sm last4">You can still open every result on BloodBoard, free</p>`);
  };
  const ask = (t) => {
    t = t.trim();
    if (!t) return;
    if (location.hash !== "#ask") {
      location.hash = "ask";
      cur = "ask";
      show("ask");
    }
    $("#hello").hidden = true;
    const urg = answer(t).urgent;
    if (!urg && used() >= (R.view.free_questions ?? FREE)) return wall();
    $("#perm")?.closest(".curow").remove();
    if (pend) {
      $$(".me").at(-1)?.remove();
      pend = "";
    }
    put(mine(t));
    if (okd || urg) return tell(t);
    pend = t;
    $("#log").insertAdjacentHTML(
      "beforeend",
      talk(
        `<div class="cbox" id="perm"><h3>Can I read your report to answer this?</h3><ul><li><span><b>I will see</b>Your ${M.length} results and their ranges</span></li><li><span><b>I will not see</b>Your name, your phone number or the PDF</span></li></ul><div class="cbtn"><button class="btn" data-cu="yes">Yes, read my report</button><button class="btn alt" data-cu="no">Not now</button></div></div>`,
      ),
    );
  };
  const curaBtn = (v) => {
    if (v === "yes") {
      okd = true;
      const q = pend;
      pend = "";
      $("#perm").closest(".curow").remove();
      tell(q);
    } else if (v === "no") {
      pend = "";
      $("#perm").closest(".curow").outerHTML = talk(
        `<div class="rep"><p>No problem. I have not read anything. Ask again whenever you are ready.</p></div>`,
      );
    } else if (v === "phone")
      $("#walln").innerHTML =
        `Sign in will work once CURA is connected.${R.key === "own" ? "" : ` <button data-cu="again">Start the sample again</button>`}`;
    else if (v === "again") askInit();
  };
  $("#form").addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      ask($("#msg").value);
      $("#msg").value = "";
    },
    { signal: life.signal },
  );
  $("#orbm").outerHTML = orb();
  const askInit = () => {
    hist = [];
    okd = false;
    pend = "";
    busy++;
    $("#log").innerHTML = "";
    $("#hello").hidden = false;
    const F = R.F.filter((f) => f.id !== "other"),
      qf = (f) => `What does my ${T[f.id].name.replace(/^(?!Vitamin)./, (x) => x.toLowerCase())} result mean?`;
    const big = R.first.length
      ? [
          ["obj-steth", "What needs a doctor", "Is this urgent?"],
          ["obj-brain", "Understand my results", "What should I look at first?"],
          ["obj-vial", "Get ready for the visit", "What should I ask my doctor?"],
        ]
      : [
          ["obj-brain", "Understand my results", "What should I look at first?"],
          [myFood(), "Eat better for my body", "What should I eat?"],
          F[0]
            ? [mkPic(by[order(F[0])[0]]), "Go deeper on one result", qf(F[0])]
            : ["obj-vial", "Hear the good news", "What is the good news?"],
        ];
    $("#big3").innerHTML = big
      .map((b) => `<button data-q="${esc(b[2])}">${pic(b[0])}<b>${b[1]}</b><span>${esc(b[2])}</span></button>`)
      .join("");
    $("#sug").innerHTML = [
      ...F.slice(R.first.length ? 0 : 1, 3).map(qf),
      F[0] && "What is the good news?",
      "What is missing from my report?",
    ]
      .filter(Boolean)
      .map((s) => `<button data-q="${esc(s)}">${esc(s)}</button>`)
      .join("");
    $("#curg").hidden = !R.first.length;
    $("#curg").innerHTML = R.first.length
      ? `<p><b>Please see a doctor today</b></p><div class="chips">${R.first.map((m) => chip(m.id, 1)).join("")}</div>`
      : "";
    left();
  };

  // ---------- drops ----------
  const drops = () =>
    M.filter((m) => m.st !== "check").map((m) => {
      const f = story(m.id);
      return {
        id: m.id,
        label: m.short,
        val: String(m.val).replace("Slightly hazy", "Hazy"),
        st: off.includes(m) ? "high" : m.near ? "low" : m.st,
        off: off.includes(m),
        sys: m.sys,
        story: f?.id,
      };
    });
  const cap0 = () => {
    const f = R.F.find((z) => z.ids.length > 2 && z.id !== "other");
    $("#pcap").innerHTML =
      `<span class="soft">${f ? `Try ${by[f.ids.find((i) => !by[i].q)].short}. It belongs to a story with ${f.ids.length} results.` : "The big drops are outside the lab's range."}</span><button class="chip" data-stir>Stir</button>`;
  };
  const pickD = (id, n, pull) => {
    if (!id) return cap0();
    const m = by[id],
      f = story(id);
    $("#pcap").innerHTML =
      `<span><b>${m.name}</b> ${esc(m.val)} ${m.unit}. ${stx(m)}. ${off.includes(m) && deepOf(m) && !pull ? what(m).split(". ").slice(0, 2).join(". ").replace(/\.$/, "") + "." : ""}${f && f.id !== "other" && n ? ` ${n} other${n > 1 ? "s follow" : " follows"}, because they tell the same ${T[f.id].name.toLowerCase().replace("b12", "B12").replace("vitamin d", "vitamin D")} story.` : ""}</span>${f ? `<button class="btn" data-mk="${id}">Know more</button>` : ""}<button class="chip" data-m="${id}">Details</button>`;
  };
  const flow = Flow($("#flow"), {
    pick: pickD,
    name: (k, mode, b) => {
      const o = b.filter((z) => z.off).length;
      return mode === "body"
        ? [
            SYSTEMS.find((s) => s.id === k).name.split(" and ")[0],
            o ? `${o} outside range` : b.every((z) => z.st === "none") ? "No range" : "In range",
          ]
        : k === "ok"
          ? ["Nothing to fix here", `${b.length} results`]
          : [T[k].name, `${b.length} result${b.length > 1 ? "s" : ""}`];
    },
  });
  const pour = Flow($("#pour"), {
    mode: "pour",
    floor: (W) => (W > 860 ? [20, W - 20] : [0, W]),
    paper: (W, H) => (W > 860 ? [W * 0.66, H * 0.1, 230, 290] : [W * 0.1, -60, W * 0.8, 40]),
  });
  const setD = () => {
    flow.load(drops());
    cap0();
  };

  // ---------- reading a report ----------
  let timer = 0;
  // Explanations are written for everyone. On a man's report, the parts about periods and pregnancy are left out. Hormone and pregnancy tests keep their full text.
  const HERS = /pregnan|menstru|menopaus|breastfeed|(?<!set |long |longer )\bperiods?\b/i,
    KEEP = /^(testo|dheas|prl|lh|fsh|afp|ca125|igf|cort)$/;
  const him = (s) =>
    s
      .replace(/low iron from heavy periods or low iron intake/, "low iron intake")
      .replace(/such as heavy periods or blood loss/, "such as blood loss")
      .replace(/ including heavy periods/, "")
      .replace(/through heavy periods or the gut/, "through the gut")
      .replace(/^Heavy periods or (other )?blood loss$/, "Blood loss")
      .replace(/, such as heavy periods$/, "")
      .replace(/include heavy periods, pregnancy, /, "include ")
      .replace(/^Pregnancy or hormone/, "Hormone")
      .replace(/Pregnancy or hormone pills can also/, "Hormone pills can also")
      .replace(/changes in periods or mood/, "changes in mood")
      .replace(/, periods, mood/, ", mood")
      .replace(/ferritin, periods, and/, "ferritin and")
      .replace(/ and you were not on your period/, "")
      .replace(/ (during|or during) pregnancy(, with| or with)/, " with")
      .replace(/ or during pregnancy/, "")
      .replace(/, except in pregnancy or before/, ", except before")
      .replace(/children, teenagers and pregnant women/, "children and teenagers")
      .replace(/ and affect periods and pregnancy/, "")
      .replace(/, and matters especially before and during pregnancy/, "")
      .replace(/, pregnancy( or|,)/, "$1")
      .replace(/ and in women\b/, "")
      .replace(/ and women\b/, "")
      .split(/(?<=[.!?])\s+/)
      .filter((z) => !HERS.test(z))
      .join(" ");
  const hisCopy = (o) =>
    typeof o === "string"
      ? him(o)
      : Array.isArray(o)
        ? o
            .map((x) => {
              const y = hisCopy(x);
              return Array.isArray(x) && x.length && y.length < x.length && x.every((z) => typeof z === "string") && x.length <= 3
                ? null
                : y;
            })
            .filter((y) => y !== null && y !== "")
        : o && typeof o === "object"
          ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, hisCopy(v)]))
          : o;
  // The full text is kept on each list, so it is still whole when a person leaves this page and comes back
  const FULL = Symbol.for("full text");
  const TEXTS = [C, T, X, DD, HOW, CARD],
    BOTH = TEXTS.map((t) => (t[FULL] ??= { ...t })),
    HIS = BOTH.map((t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, KEEP.test(k) || k === "hormones" ? v : hisCopy(v)])));
  const speakTo = (man) => {
    TEXTS.forEach((t, i) => Object.assign(t, (man ? HIS : BOTH)[i]));
    $("#pgn").textContent = man ? "On medicines?" : "Pregnant or on medicines?";
  };
  const read = (rep) => {
    speakTo(sexOf(rep) === "m");
    R = build(rep);
    ({ M, by, off } = R);
    part = null;
    plan = [];
    mk = null;
    filt = off.length ? "off" : "all";
    sysF = "";
    topic = R.F[0]?.id;
    dash();
    setD();
    askInit();
  };
  const PG = () => new Set(M.map((m) => m.page)).size;
  // Drops while reading: the colour of each result, without its name or number. Numbers we still have to ask about are grey
  const plain = () =>
    M.map((m) => ({
      id: m.id,
      label: "",
      val: "",
      st: off.includes(m) ? "high" : m.near ? "low" : m.st === "check" ? "none" : m.st,
      off: false,
    }));
  // What is inside BloodBoard, without any results. Each one lights up while the report is read, and opens once reading is done.
  // Food has no place here when a doctor has to go first.
  const doorsNew = () => {
    const urg = R.first.length,
      food = !urg && !ADV().thali.veg.stop;
    $("#doors ul").innerHTML = [
      [figPic(), "Your body", "Every result, on the part it belongs to", `data-go="overview"`],
      food && [myFood(), "Your daily plate", "Foods picked for your results", `data-jump="plate"`],
      urg
        ? ["obj-steth", "What to do now", "Who to see, and what to take along", `data-jump="next"`]
        : ["obj-dumbbell", "Your action plan", "Clear goals, with small steps", `data-jump="next"`],
      ["cura", "Ask CURA", "Five free questions about your report", `data-go="ask"`],
    ]
      .filter(Boolean)
      .map((d) => `<li><button ${d[3]} disabled>${d[0] === "cura" ? orb() : pic(d[0])}<h3>${d[1]}</h3><p>${d[2]}</p></button></li>`)
      .join("");
  };
  const doors = (n, open) =>
    $$("#doors button").forEach((b, k) => {
      b.classList.toggle("lit", k < n);
      b.disabled = !open;
    });
  // done: show the finished page at once, when a person comes back to it. After a reload there is no report in the page, so #reading goes to the start.
  let opened = false;
  const process = (rep, done) => {
    opened = true;
    read(rep);
    cur = "process";
    if (location.hash !== "#reading") history.replaceState(null, "", "#reading");
    show("process");
    pour.load(plain());
    clearTimeout(timer);
    $("#confirm").hidden = true;
    let i = done ? 5 : 0;
    $("#ptitle").textContent = "Reading your report";
    doorsNew();
    const bad = R.checks.filter((c) => !c.ok),
      good = R.checks.length - bad.length,
      dif = 0;
    const S = [
      [
        rep.kind === "text" ? "Reading the text" : "Reading the pictures",
        rep.kind === "text"
          ? `Results read from ${PG()} of ${rep.total} pages`
          : `Results read from ${PG()} of ${rep.total} pages, ${rep.view.text_pages ? "most" : "all"} of them pictures`,
      ],
      [
        "Finding your results",
        `${M.length} results, matched to ${SYS().length} parts of the body${R.extra.length ? `. ${R.extra.length} more are listed as your lab printed them` : ""}`,
      ],
      [
        "Checking the numbers",
        `${R.checks.length ? (bad.length ? `${bad.length} of ${R.checks.length} checks between your results did not fit` : "Results that should agree with each other do") : "Not enough numbers to cross-check"}${dif ? `. ${dif} test has two different ranges in this PDF, so the first one is used` : ""}`,
      ],
      [
        "Looking for anything urgent",
        R.first.length
          ? `${R.first.length} ${R.first.length === 1 ? "result needs" : "results need"} a doctor first`
          : `No result crossed our urgent limits${R.unsafe.length ? `. ${R.unsafe.length} could not be checked, because the unit was not clear` : ""}`,
      ],
      ["Joining the dots", "Your results are grouped by what they have in common"],
    ];
    const step = () => {
      doors(i);
      $("#stages").innerHTML = S.map(
        (s, k) =>
          `<li class="${k < i ? "ok" : k === i ? "on" : ""}"><span class="tick"></span><b>${s[0]}</b>${k < i ? `<p>${s[1]}</p>` : ""}</li>`,
      ).join("");
      if (i++ < S.length) timer = later(step, 700);
      else {
        $("#ptitle").textContent = "Your report has been read";
        R.ask.length ? doubt() : ready();
      }
    };
    step();
  };
  // One question at a time, with the picture of that row. Skipping is fine: the number then stays out of the results.
  const askHtml = (m) =>
    `<h3>${m.odd ? "One number does not fit the others" : m.val === "?" ? "One number we could not read" : "Is this number right?"}</h3><p style="margin-top:6px">${m.sums ? `Your other results suggest a number near ${m.sums} for ${esc(m.name)}. ` : ""}${m.val === "?" ? "Please type it from your report." : "What does your report say?"}</p>${R.key === "own" ? `<img class="rowpic" src="${API}/reports/${R.view.id}/row/${m.id}.png" alt="This row on your report" onerror="this.remove()">` : ""}<div class="crop" style="filter:none"><span>${m.name}</span><label class="sr" for="fix">${m.name}</label><input id="fix" inputmode="decimal" autocomplete="off" value="${m.val === "?" ? "" : esc(m.val)}"><span>${m.unit}</span></div><p id="fixe" class="sm" role="alert" style="color:#a3142f"></p><div class="acts" style="margin-top:0"><button class="btn" data-fix="${m.id}">Yes, my report says this</button><button class="btn alt" data-skip="${m.id}">Skip for now</button></div>`;
  let skipped = [];
  const doubt = () => {
    const k = R.ask.find((i) => !skipped.includes(i));
    if (!k) return ready();
    const c = $("#confirm");
    c.hidden = false;
    doors(0);
    c.innerHTML = askHtml(by[k]);
  };
  const askCheck = (id) =>
    openOv(`<div class="dlg" role="dialog" aria-modal="true" aria-label="Check this number" tabindex="-1">${askHtml(by[id])}</div>`);
  const fixed = async (id) => {
    const i = $("#fix"),
      v = i.value.trim(),
      m = by[id],
      same = v === String(m.val),
      here = !ov.hidden;
    if (!v) {
      $("#fixe").textContent = "Type the number exactly as your report shows it.";
      return;
    }
    if (R.key !== "own") {
      skipped.push(id);
      m.odd = 0;
      return here ? closeOv() : doubt();
    }
    const r = await fetch(`${API}/reports/${R.view.id}/check`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: id, value: same ? null : v, sure: i.dataset.asked === v }),
      }).catch(() => null),
      j = r && (await r.json().catch(() => null));
    if (!r?.ok) {
      i.dataset.asked = v;
      $("#fixe").textContent = j?.detail && typeof j.detail === "string" ? j.detail : "This could not be saved. Please try again.";
      return;
    }
    const rep = { ...reps.at(-1), view: j };
    reps[reps.length - 1] = rep;
    const keep = plan;
    read(rep);
    plan = keep;
    if (here) {
      closeOv();
      count();
    } else {
      pour.load(plain());
      doorsNew();
      doubt();
    }
  };
  // The count inside a wreath: one even ring, one drop for each result, all in the same red so nothing is given away, with the body parts that were tested beside it.
  const wreath = () => {
    const n = M.length,
      k = Math.min(1.3, 54 / n),
      P = [...new Set([...new Set(M.map((m) => m.sys))].map((s) => partPic(s)))].slice(0, 6),
      h = Math.ceil(P.length / 2),
      side = (l) => `<div class="rdo" aria-hidden="true">${l.map((p) => pic(p)).join("")}</div>`;
    return `<div class="rdh">${side(P.slice(0, h))}<div class="rdc"><svg viewBox="0 0 220 220" aria-hidden="true">${M.map((m, i) => `<path d="M0-8C2-4 4.5-1 4.5 2.5A4.5 4.5 0 0 1-4.5 2.5C-4.5-1-2-4 0-8Z" transform="rotate(${((i * 360) / n).toFixed(2)} 110 110) translate(110 16) scale(${k.toFixed(3)} ${Math.min(1.4, k * 1.4).toFixed(3)})" fill="#ff5a72" style="animation-delay:${Math.round((i * 1100) / n)}ms"/>`).join("")}</svg><b>${n}</b><span>${n === 1 ? "result" : "results"}</span></div>${side(P.slice(h))}</div><h3 class="rdt">Ready to explore</h3>`;
  };
  const ready = (t) => {
    const c = $("#confirm");
    c.hidden = false;
    doors(9, 1);
    c.innerHTML = `${R.first.length ? `<div class="rd1"><b>${M.length}</b><h3>results, ready to explore</h3></div>` : wreath()}${t ? `<p style="margin-top:12px">${t}</p>` : ""}${R.first.length ? `<div class="rdu"><b>Please show this report to a doctor first</b>${R.first.map((m) => m.name).join(", ")}</div>` : ""}<p style="margin-top:18px;font-size:20px">See what they mean for your body, your food and your next steps</p><div class="acts"><button class="btn" data-go="overview">Check your BloodBoard</button></div>`;
  };

  // Your own file goes to our reader, which forgets it once it has been read
  const say = (h, p, retry) => {
    openOv(
      `<div class="dlg" role="dialog" aria-modal="true" aria-label="${h}" tabindex="-1"><h2 style="font-size:26px">${h}</h2><p style="margin-top:10px">${esc(p)}</p>${retry ? `<div class="acts"><button class="btn" data-start>Use a sample report</button><button class="btn alt" data-close>Go back</button></div>` : ""}</div>`,
    );
  };
  const gotFile = async (f) => {
    if (!f) return;
    $("#file").value = "";
    if (f.size > 20e6) return say("This file is too large", "Please choose a file under 20 MB.", 1);
    say("Reading your report", "Sending the file.");
    const line = (t) => {
      const p = $(".dlg p");
      if (p) p.textContent = t;
    };
    const no = (m) => say("We could not read this report", m, 1);
    try {
      const d = new FormData();
      d.append("file", f);
      const r = await fetch(API + "/reports", { method: "POST", body: d }),
        j = await r.json();
      if (!r.ok) return no(j.detail);
      let v = j;
      while (v.state === "reading") {
        await new Promise((z) => later(z, 700));
        v = await (await fetch(`${API}/reports/${j.id}`)).json();
        if (v.total) line(`Page ${v.done} of ${v.total} is done.`);
      }
      if (v.state !== "ready") return no(v.message || v.detail);
      if (ov.hidden) return;
      const rep = {
        key: "own",
        label: "My report",
        kind: v.picture_pages > v.text_pages ? "pictures" : "text",
        who: "Your report",
        date: "",
        src: "",
        total: v.pages,
        view: v,
      };
      skipped = [];
      reps = [...REPORTS, rep];
      closeOv();
      process(rep);
    } catch {
      no("The reader could not be reached. Check your connection and try again.");
    }
  };

  $("#forget").addEventListener(
    "click",
    async () => {
      const r = await fetch(`${API}/reports/${R.view.id}`, { method: "DELETE" }).catch(() => null);
      if (!r?.ok) {
        $("#copied").textContent = "This could not be deleted. Please try again.";
        return;
      }
      reps = [...REPORTS];
      read(REPORTS[0]);
      go("start");
      later(() => say("Your report is deleted", "The results are gone from our side too."), 80);
    },
    { signal: life.signal },
  );
  // ---------- motion ----------
  // Everything here is extra: with "reduce motion" on, the page shows the same things without moving them.
  const EO = "cubic-bezier(.23,1,.32,1)",
    EIO = "cubic-bezier(.77,0,.175,1)",
    EDR = "cubic-bezier(.32,.72,0,1)",
    mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  // The pill behind the chosen tab slides over from the one before it
  const pillAt = {};
  const slide = (sel, on = $(`${sel} [aria-pressed=true],${sel} [aria-current]`)) => {
    const box = $(sel);
    if (!on) return delete pillAt[sel];
    $(".pl", box)?.remove();
    on.insertAdjacentHTML("afterbegin", `<i class="pl" aria-hidden="true"></i>`);
    const to = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight],
      was = pillAt[sel];
    if (!to[2]) return;
    pillAt[sel] = to;
    if (box.scrollWidth > box.clientWidth + 4)
      box.scrollTo({ left: to[0] - (box.clientWidth - to[2]) / 2, behavior: calm ? "auto" : "smooth" });
    if (was && !calm && was + "" !== to + "")
      $(".pl", on).animate(
        [
          { transform: `translate(${was[0] - to[0]}px,${was[1] - to[1]}px) scale(${was[2] / to[2]},${was[3] / to[3]})` },
          { transform: "none" },
        ],
        { duration: 280, easing: EO },
      );
  };
  // Runs once, when a person first scrolls to something
  const waitFor = new WeakMap(),
    eyes = keep(
      new IntersectionObserver(
        (a) =>
          a.forEach((e) => {
            if (e.isIntersecting) {
              eyes.unobserve(e.target);
              waitFor.get(e.target)?.();
            }
          }),
        { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
      ),
    );
  const seen = (el, f) => {
    waitFor.set(el, f);
    eyes.observe(el);
  };
  // Your mark starts at the edge of the lab range and travels to your number, so the distance is what you see
  const partSeen = new Set();
  const travel = () => {
    const k = R.key + part;
    if (calm || partSeen.has(k)) return;
    partSeen.add(k);
    $$("#cards .gz.big").forEach((g) => {
      const ok = $(".ok", g),
        em = $("em", g),
        b = $("b", g),
        hi = (m) => (m > ok.offsetLeft + ok.offsetWidth ? ok.offsetLeft + ok.offsetWidth : m < ok.offsetLeft ? ok.offsetLeft : m);
      if (!ok) return;
      seen(g, () => {
        const at = em.offsetLeft + em.offsetWidth / 2,
          d = hi(at) - at;
        if (Math.abs(d) > 3)
          [em, b].forEach((x) =>
            x.animate([{ translate: `${d}px 0` }, { translate: "0 0" }], { duration: 950, delay: 120, easing: EIO, fill: "backwards" }),
          );
      });
    });
  };
  const aimAt = () => {
    if (!calm)
      $$("#dn .aim").forEach((a) => {
        const i = $("i", a),
          to = $(".to", a);
        if (i && to)
          seen(a, () => {
            i.animate([{ clipPath: "inset(-8px 100% -8px 0)" }, { clipPath: "inset(-8px -4px -8px 0)" }], {
              duration: 700,
              easing: EIO,
              fill: "backwards",
            });
            to.animate(
              [
                { opacity: 0, transform: "translateX(-8px)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 300, delay: 480, easing: EO, fill: "backwards" },
            );
          });
      });
  };
  // The ring fills in one result at a time, then the body parts light up
  let wakeT = 0;
  const wake = () => {
    if (calm) return;
    const s = $("#stage");
    clearTimeout(wakeT);
    s.classList.remove("wake");
    s.getBoundingClientRect();
    s.classList.add("wake");
    wakeT = later(() => s.classList.remove("wake"), 3000);
  };
  // Move near the ring and the marks lean out. The nearest one says which result it is. A click anywhere on the ring opens it
  const ringAt = (e) => {
    const s = $("#stage"),
      c = s.getScreenCTM();
    if (!c) return;
    const x = (e.clientX - c.e) / c.a - 500,
      y = (e.clientY - c.f) / c.d - 360,
      r = Math.hypot(x, y);
    if (r < 272 || r > 345) return;
    const t = $$(".tk", s),
      n = t.length,
      k = ((Math.atan2(y, x) / (2 * Math.PI) + 0.25 + 1) % 1) * n - 0.5;
    return { t, n, k, near: t[(Math.round(k) + n) % n] };
  };
  const lean = (p) => {
    const t = $$("#stage .tk");
    t.forEach((l, i) => {
      const d = p ? Math.abs(((i - p.k + p.n * 1.5) % p.n) - p.n / 2) : 9;
      l.style.transform = d < 4 ? `scale(${(1 + 0.052 * (1 - d / 4) ** 1.4).toFixed(4)})` : "";
    });
  };
  const tipOff = () => {
    $("#tip").classList.remove("on");
    lean();
  };
  $("#stage").addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      const p = e.target.closest(".spot") ? null : ringAt(e),
        t = $("#tip");
      if (!p) return tipOff();
      if (!calm) lean(p);
      const m = by[p.near.dataset.m];
      $("#stage").style.cursor = "pointer";
      t.innerHTML = `<b>${esc(m.name)}</b>${esc(m.val)} ${m.unit} <em class="${off.includes(m) ? "off" : m.near ? "near" : m.st === "in" ? "" : "none"}">${stx(m)}</em>`;
      const w = t.offsetWidth,
        h = t.offsetHeight;
      t.style.transform = `translate(${Math.min(innerWidth - w - 8, Math.max(8, e.clientX - w / 2))}px,${e.clientY - h - 18 < 74 ? e.clientY + 22 : e.clientY - h - 18}px)`;
      t.classList.add("on");
    },
    { signal: life.signal },
  );
  $("#stage").addEventListener("pointerleave", tipOff, { signal: life.signal });
  $("#stage").addEventListener(
    "click",
    (e) => {
      if (e.target.closest("[data-m],.spot")) return tipOff();
      const p = ringAt(e);
      if (p) {
        e.stopPropagation();
        tipOff();
        drawer(p.near.dataset.m);
      }
    },
    { signal: life.signal },
  );
  // Point at a count and only those marks stay lit
  ["pointerover", "focusin"].forEach((t) =>
    $("#counts").addEventListener(
      t,
      (e) => {
        const b = e.target.closest("[data-f]");
        if (b) $("#stage").dataset.only = b.dataset.f;
      },
      { signal: life.signal },
    ),
  );
  ["pointerleave", "focusout"].forEach((t) =>
    $("#counts").addEventListener(
      t,
      () => {
        delete $("#stage").dataset.only;
      },
      { signal: life.signal },
    ),
  );
  if (mouse)
    document.addEventListener(
      "pointermove",
      (e) => {
        const c = e.target.closest?.(".dis div,.big3 button");
        if (c) {
          const r = c.getBoundingClientRect();
          c.style.setProperty("--px", e.clientX - r.left + "px");
          c.style.setProperty("--py", e.clientY - r.top + "px");
        }
      },
      { signal: life.signal },
    );
  // The plate turns, so the bowl you tapped comes to rest beside its words
  let bowlAt = null;
  const turn = (gi, n) => (gi < 0 ? 0 : (-gi / n) * 360) + (innerWidth <= 860 ? 90 : 0);
  const spin = (t0, ids) => {
    const p = $("#thali"),
      was = bowlAt;
    bowlAt = { t: t0, ids };
    const w = p.offsetWidth;
    if (!was || calm || !w || was.ids !== ids || was.t === t0) return;
    const d = ((((was.t - t0) % 360) + 540) % 360) - 180;
    $$("button", p).forEach((b, i, a) => {
      const g = (((i / a.length) * 360 + t0) * Math.PI) / 180,
        F = Array.from({ length: 13 }, (_, k) => {
          const x = g + (d * (1 - k / 12) * Math.PI) / 180;
          return {
            translate: `${(0.36 * w * (Math.cos(x) - Math.cos(g))).toFixed(1)}px ${(0.36 * w * (Math.sin(x) - Math.sin(g))).toFixed(1)}px`,
          };
        });
      b.animate(F, { duration: 560, easing: EIO });
    });
    $("#food").animate(
      [
        { opacity: 0, transform: "translateX(14px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320, delay: 160, easing: EO, fill: "backwards" },
    );
  };
  // The page is long, so a small bar says where you are and takes you to the next part
  const DOCK = [
    ["parts", "Results"],
    ["plate", "Plate"],
    ["next", "Plan"],
    ["half", "Bio-AI"],
  ];
  let dockOn = "";
  const dock = () => {
    dockOn = "";
    delete pillAt["#dock"];
    $("#dock").innerHTML = DOCK.filter((d) => !$("#s-" + d[0]).hidden)
      .map((d) => `<button data-jump="${d[0]}">${d[1]}</button>`)
      .join("");
    where();
  };
  const where = () => {
    const k = $("#dock");
    if (cur !== "overview") return;
    const top = (i) => $("#s-" + i).getBoundingClientRect(),
      a = [...$$("button", k)],
      on = top("parts").top < innerHeight * 0.6;
    k.classList.toggle("on", on && a.length > 1 && (innerWidth <= 860 || $("footer").getBoundingClientRect().top > innerHeight - 12));
    if (!on) return;
    const n = a.filter((b) => top(b.dataset.jump).top < innerHeight * 0.45).at(-1) || a[0];
    if (n.dataset.jump === dockOn) return;
    dockOn = n.dataset.jump;
    a.forEach((b) => (b === n ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    slide("#dock", n);
  };
  let tickW = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (tickW) return;
      tickW = 1;
      frame(() => {
        tickW = 0;
        where();
      });
    },
    { signal: life.signal, passive: true },
  );
  // Sheets leave the way they came. On a phone, pull the handle down to close
  const leave = (from = "") => {
    if (calm || !ov.childNodes.length) return;
    const g = document.createElement("div"),
      low = innerWidth <= 860;
    g.inert = true;
    g.append(...ov.childNodes);
    root.append(g);
    const d = $(".dr", g),
      s = $(".scrim", g),
      o = { duration: 240, easing: EDR, fill: "forwards" };
    s?.animate([{ opacity: 1 }, { opacity: 0 }], o);
    d
      ? d.animate([{ transform: from || "none" }, { transform: low ? "translateY(100%)" : "translateX(100%)" }], o)
      : $(".dlg", g)?.animate([{ opacity: 1 }, { opacity: 0 }], o);
    later(() => g.remove(), 260);
  };
  let pull = null;
  ov.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.target.closest(".grab")) return;
      const d = $(".dr", ov);
      e.target.setPointerCapture(e.pointerId);
      pull = { d, y: e.clientY, t: performance.now(), v: 0, l: e.clientY };
      d.style.animation = "none";
    },
    { signal: life.signal },
  );
  ov.addEventListener(
    "pointermove",
    (e) => {
      if (!pull) return;
      const n = performance.now();
      pull.v = (e.clientY - pull.l) / Math.max(1, n - pull.t);
      pull.l = e.clientY;
      pull.t = n;
      const y = e.clientY - pull.y;
      pull.d.style.transform = `translateY(${y > 0 ? y : y * 0.15}px)`;
    },
    { signal: life.signal },
  );
  ["pointerup", "pointercancel"].forEach((t) =>
    ov.addEventListener(
      t,
      (e) => {
        if (!pull) return;
        const { d, y, v } = pull,
          dy = e.clientY - y;
        pull = null;
        if (t === "pointerup" && (dy > 140 || v > 0.5)) {
          const at = d.style.transform;
          d.style.transform = "";
          return closeOv(at);
        }
        const at = d.style.transform;
        d.style.transform = "";
        if (!calm) d.animate([{ transform: at }, { transform: "none" }], { duration: 320, easing: EDR });
      },
      { signal: life.signal },
    ),
  );
  // First page: the body is read from top to bottom, the steps join up as you scroll, and the cards drift a little with the pointer
  $("#scan").innerHTML =
    `<rect class="bar1" x="60" width="712" height="7" rx="4" fill="#8fd3cd"/>` +
    [
      ["thyroid", "Thyroid", 1],
      ["heart", "Heart", 1],
      ["liver", "Liver", 0],
    ]
      .map(([id, n, r]) => {
        const s = SPOTS.find((z) => z[0] === id),
          w = n.length * 17 + 44,
          x = r ? s[1] + 34 : s[1] - 34 - w;
        return `<g class="sp1" style="--y:${(s[2] / 940).toFixed(2)}"><circle cx="${s[1]}" cy="${s[2]}" r="28" fill="#8fd3cd" opacity=".3"/><circle cx="${s[1]}" cy="${s[2]}" r="12" fill="#8fd3cd" stroke="#fff" stroke-width="4"/><rect class="lb" x="${x}" y="${s[2] - 28}" width="${w}" height="56" rx="28"/><text x="${x + w / 2}" y="${s[2] + 11}" text-anchor="middle">${n}</text></g>`;
      })
      .join("");
  seen($("#scan"), () => $("#scan").classList.add("go"));
  $$("#what-you-get .path li").forEach((l, i) => seen(l, () => later(() => l.classList.add("on"), calm ? 0 : i * 160)));
  if (mouse && !calm)
    $(".fan").addEventListener(
      "pointermove",
      (e) => {
        const x = e.clientX / innerWidth - 0.5,
          y = e.clientY / innerHeight - 0.5;
        $$(".pcs .pc").forEach((c, i) => {
          const k = [30, 16, 16, 30][i] || 16;
          c.style.translate = `${(-x * k).toFixed(1)}px ${(-y * k).toFixed(1)}px`;
        });
      },
      { signal: life.signal },
    );

  // Open or close a folded card on a phone
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-fold]");
      if (!b) return;
      const c = b.closest(".cd,.gl"),
        s = c.classList.toggle("shut");
      b.setAttribute("aria-expanded", !s);
      b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/^(Show|Hide)/, s ? "Show" : "Hide"));
      if (!s && !calm)
        [...c.children].slice(1).forEach((k) =>
          k.animate(
            [
              { opacity: 0, transform: "translateY(-6px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 240, easing: EO },
          ),
        );
    },
    { signal: life.signal },
  );

  // ---------- navigation ----------
  const NAV = [
      ["overview", "BloodBoard"],
      ["explore", "Every drop"],
      ["bioai", "Bio-AI"],
      ["ask", "Ask CURA"],
    ],
    VIEWS = ["overview", "explore", "bioai", "ask", "lifestyle"];
  const show = (v) => {
    $$(".view").forEach((e) => (e.hidden = e.id !== "v-" + v));
    const app = VIEWS.includes(v);
    root.classList.toggle("app", app);
    $("#nav").hidden = !app;
    $("#top").hidden = v !== "start";
    const tab = v === "lifestyle" ? "bioai" : v;
    $("#nav").innerHTML = NAV.map((z) => `<a href="#${z[0]}" ${z[0] === tab ? 'aria-current="page"' : ""}>${z[1]}</a>`).join("");
    slide("#nav");
    if (v === "overview") {
      count();
      half();
      slide("#sw");
      slide("#tabs");
      slide("#diet");
      wake();
      dock();
    } else $("#dock").classList.remove("on");
    if (v === "lifestyle") quiz();
    if (v === "bioai") bio();
    window.scrollTo(0, 0);
    if (v === "lifestyle") fillBody();
    else Scene.stop();
  };
  const route = () => {
    clearTimeout(timer);
    if (!ov.hidden) closeOv();
    const h = location.hash.slice(1).replace(/^body$/, "overview");
    if (h === "reading" && opened) return cur === "process" || process(R, 1);
    const v = VIEWS.includes(h) ? h : "start";
    if (v === cur) return;
    cur = v;
    show(v);
  };
  const go = (v) => {
    if (location.hash === "#" + v) {
      cur = v;
      show(v);
    } else location.hash = v;
  };
  window.addEventListener("hashchange", route, { signal: life.signal });
  const WHERE = { play: "explore", results: "explore", extra: "explore" };
  const jump = (id, now) => {
    const f = () => $("#s-" + id).scrollIntoView({ behavior: calm || now ? "auto" : "smooth" }),
      v = WHERE[id] || "overview";
    if (cur !== v) {
      go(v);
      cur = v;
      show(v);
      frame(f);
    } else f();
  };
  $("#file").addEventListener("change", (e) => gotFile(e.target.files[0]), { signal: life.signal });
  const dz = $("#drop");
  ["dragover", "dragleave", "drop"].forEach((t) =>
    dz.addEventListener(
      t,
      (e) => {
        e.preventDefault();
        dz.classList.toggle("over", t === "dragover");
        if (t === "drop") gotFile(e.dataTransfer.files[0]);
      },
      { signal: life.signal },
    ),
  );
  $("#home").addEventListener(
    "click",
    () => {
      history.replaceState(null, "", location.pathname + location.search);
      cur = "start";
      show("start");
    },
    { signal: life.signal },
  );
  $("#q").addEventListener(
    "input",
    () => {
      sysF = "";
      list();
    },
    { signal: life.signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      const g = e.target.closest?.(".spot");
      if (g && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        pick(g.dataset.sys);
      }
    },
    { signal: life.signal },
  );
  const pick = (id) => {
    if (!ov.hidden) closeOv();
    if (cur === "overview" && (outs(id) || nears(id).length)) {
      part = id;
      parts();
      return jump("parts");
    }
    sysF = cur === "explore" && sysF === id ? "" : id;
    $("#q").value = "";
    list();
    jump("results");
  };
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest(
        "[data-close],[data-part],[data-m],[data-sys],[data-topic],[data-mk],[data-pic],[data-plan],[data-go],[data-b],[data-u],[data-bp],[data-next],[data-prev],[data-f],[data-q],[data-askm],[data-start],[data-fix],[data-skip],[data-check],[data-jump],[data-rep],[data-diet],[data-pm],[data-stir],[data-pg],[data-sample],[data-up],[data-cu],[data-look]",
      );
      if (!b) return;
      const d = b.dataset;
      if ("close" in d) closeOv();
      else if (d.part) {
        part = d.part;
        parts();
        $(`#tabs [data-part="${part}"]`).focus({ preventScroll: true });
      } else if (d.m) drawer(d.m);
      else if (d.sys) {
        const in_ = b.closest("#rings");
        if (in_) {
          sysF = sysF === d.sys ? "" : d.sys;
          $("#q").value = "";
          list();
          $(`#rings [data-sys="${d.sys}"]`).focus({ preventScroll: true });
        } else pick(d.sys);
      } else if (d.mk) {
        const inn = b.closest(".mks");
        drawer(d.mk);
        if (inn) $(`.mks [data-mk="${d.mk}"]`)?.focus();
      } else if (d.pic) {
        const x = b.closest(".pic"),
          g = +d.pic,
          m = by[x.dataset.of],
          v = deepOf(m).v;
        $("svg", x).innerHTML = PIC[v](!!g, m);
        $(".picc", x).textContent = CAP[v][g];
        $$("[data-pic]", x).forEach((z) => z.setAttribute("aria-pressed", z === b));
      } else if (d.topic) {
        const f = R.F.find((z) => z.id === d.topic);
        if (!ov.hidden) closeOv();
        part = homeOf(f);
        parts();
        jump("parts");
      } else if (d.plan) {
        plan = plan.includes(d.plan) ? plan.filter((p) => p !== d.plan) : [...plan, d.plan];
        nextS();
        $(`[data-plan="${d.plan}"]`).focus({ preventScroll: true });
      } else if (d.jump) jump(d.jump);
      else if (d.rep) {
        const r = reps[+d.rep];
        if (r.key !== R.key) {
          read(r);
          show("overview");
        }
      } else if (d.pm) {
        $$("#pmode button").forEach((z) => z.setAttribute("aria-pressed", z === b));
        flow.mode(d.pm);
      } else if ("stir" in d) flow.stir();
      else if (d.sample) process(REPORTS[+d.sample]);
      else if ("up" in d) {
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        $("#file").click();
      } else if (d.diet) {
        dietF = d.diet;
        plate();
        $(`[data-diet="${d.diet}"]`).focus({ preventScroll: true });
      } else if (d.pg) {
        pg = d.pg;
        plate();
        $(`[data-pg="${d.pg}"]`).focus({ preventScroll: true });
      } else if (d.go) {
        if (d.go === "lifestyle") {
          if ("redo" in d) qi = 0;
          else if (done()) return go("bioai");
          else
            qi = Math.max(
              0,
              screens().findIndex((s) => !full(s)),
            );
        }
        go(d.go);
      } else if (d.b) pickB(b);
      else if (d.u) setUnit(d.u, d.v);
      else if ("bp" in d) {
        if (B.blood_pressure === "skip") delete B.blood_pressure;
        else B.blood_pressure = "skip";
        quiz();
        $("[data-bp]").focus({ preventScroll: true });
      } else if ("next" in d) next();
      else if ("prev" in d) {
        qi--;
        quiz(1);
      } else if (d.askm) {
        closeOv();
        ask(`What does my ${by[d.askm].short} result mean?`);
      } else if (d.f) {
        filt = d.f;
        sysF = "";
        $("#q").value = "";
        list();
        if (!b.closest("#filters")) jump("results");
      } else if (d.q) ask(d.q);
      else if ("start" in d) {
        closeOv();
        process(REPORTS[0]);
      } else if (d.fix) fixed(d.fix);
      else if (d.skip) {
        skipped.push(d.skip);
        ov.hidden ? doubt() : closeOv();
      } else if (d.check) askCheck(d.check);
      else if (d.cu) curaBtn(d.cu);
      else if (d.look) {
        look = d.look;
        try {
          localStorage.setItem("look", look);
        } catch {}
        parts();
        $(`[data-look="${look}"]`).focus({ preventScroll: true });
      }
    },
    { signal: life.signal },
  );
  let wide = null;
  window.addEventListener(
    "resize",
    () => {
      const w = innerWidth <= 860;
      if (w !== wide) {
        wide = w;
        stage();
        plate();
      }
    },
    { signal: life.signal },
  );
  // Try it on the landing page: one number, one line, one answer
  const SAYS = [
    [
      10,
      "Low",
      "Your blood is carrying much less oxygen than it should",
      "Tired most of the day, breathless on stairs",
      "Show this to a doctor soon. Food alone may not be enough",
    ],
    [
      12,
      "Low",
      "Your blood is carrying less oxygen than it should",
      "Tired by evening, breathless on stairs",
      "Rajma, palak and lemon. Keep chai an hour away from meals",
    ],
    [
      13,
      "A little low",
      "Your blood is carrying slightly less oxygen than it could",
      "Often nothing, or a bit more tired than usual",
      "Rajma, palak and lemon. Keep chai an hour away from meals",
    ],
    [
      99,
      "In range",
      "Your blood is carrying oxygen well",
      "Nothing from this result",
      "Keep eating well, and check again at your yearly test",
    ],
  ];
  const demo = () => {
    const v = (+$("#dm").value).toFixed(1),
      s = SAYS.find((x) => v < x[0]);
    $("#hq").textContent = $("#sv").textContent = v;
    $("#sf").textContent = v < 13 ? "L" : "";
    $("#dmv").textContent = s[1];
    $("#demo").classList.toggle("ok", v >= 13);
    $("#dm").setAttribute("aria-valuetext", `${v}, ${s[1]}`);
    $("#dms").innerHTML = ["What it means", "You may notice", "What helps"]
      .map((k, i) => `<div><dt>${k}</dt><dd>${s[i + 2]}</dd></div>`)
      .join("");
  };
  $("#dm").addEventListener("input", demo, { signal: life.signal });
  demo();
  {
    const d = build(REPORTS[0]);
    $("#dots").innerHTML = d.M.map((m) => `<i class="${d.off.includes(m) ? "o" : m.st === "none" ? "n" : ""}"></i>`).join("");
    $("#dotn").textContent = `${d.M.length} results read, ${d.off.length} need a look`;
    $("#pl2").innerHTML = [
      ["palak", "Palak"],
      ["rajma", "Rajma"],
      ["dahi", "Dahi"],
      ["pumpkin", "Seeds"],
      ["bajra", "Bajra roti"],
      ["chai", "Chai, later"],
    ]
      .map((i) => `<div>${pic("food-" + i[0])}<span>${i[1]}</span></div>`)
      .join("");
    $("#nx").innerHTML = [
      ["real-blood", "Haemoglobin, 10.5 to 13"],
      ["real-vitamins", "B12, under 148 to 187"],
      ["real-heart", "LDL, 124 to 100"],
      ["obj-vial", "Test again in 3 months"],
    ]
      .map((x) => `<li>${pic(x[0])}${x[1]}</li>`)
      .join("");
  }
  const boot = () => {
    wide = innerWidth <= 860;
    read(REPORTS[0]);
    route();
  };
  boot();

  return () => {
    stop();
    Scene.stop();
    document.body.style.overflow = "";
  };
};
