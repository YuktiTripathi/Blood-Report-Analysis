import { TESTS } from "./data";

// The engine on the server has already decided everything here. This file only gives its answer the shape the page draws.
export const REG_BY = Object.fromEntries(TESTS.map((t) => [t.key, t]));
export const NAME_RX = Object.fromEntries(
  TESTS.map((t) => [
    t.key,
    "(?:" +
      t.names
        .map((n) => n.replace(/ /g, "[^a-z0-9]*"))
        .sort((a, b) => b.length - a.length)
        .join("|") +
      ")",
  ]),
);
export const SYSTEMS = [
  ["blood", "Blood and iron", "drop"],
  ["heart", "Heart and circulation", "heart"],
  ["sugar", "Blood sugar and metabolism", "sugar"],
  ["liver", "Liver health", "liver"],
  ["kidney", "Kidney and urinary", "kidney"],
  ["thyroid", "Thyroid health", "thyroid"],
  ["vitamins", "Vitamins and nutrition", "sun"],
  ["bones", "Bone and mineral health", "muscle"],
  ["hormones", "Hormonal health", "brain"],
  ["inflam", "Immunity and inflammation", "flame"],
  ["markers", "Cancer-related markers", "focus"],
  ["other", "Other tests", "glass"],
].map((s) => ({ id: s[0], name: s[1], icon: s[2] }));
export const build = (rep) => {
  const v = rep.view,
    one = (m, i) => ({
      id: m.key || "x" + i,
      val: m.value || "?",
      n: m.number,
      cens: m.sign,
      unit: m.unit,
      lo: m.lo,
      hi: m.hi,
      ex: m.open,
      many: m.many_ranges,
      ref: m.expected,
      q: m.number === null && m.status !== "check" ? 1 : 0,
      page: m.page,
      st: m.status,
      near: m.near || "",
      band: m.band || "",
      flag: m.lab_flag || "",
      odd: m.odd,
      sums: m.sum_suggests,
      urgent: m.urgent,
    });
  const M = v.results.map((m) => {
      const t = REG_BY[m.key];
      return { ...one(m), name: t.name, short: t.short, sys: t.system, urine: t.specimen === "urine", canon: m.canonical_id };
    }),
    by = Object.fromEntries(M.map((m) => [m.id, m]));
  const extra = v.unknown.map((u, i) => ({ ...one(u, i), name: u.printed_name, short: u.printed_name, sys: "" }));
  return {
    ...rep,
    M,
    by,
    extra,
    off: M.filter((m) => ["low", "high", "diff"].includes(m.st)),
    F: v.stories,
    first: v.first.map((k) => by[k]),
    checks: v.sums,
    ask: v.ask,
    unsafe: v.not_safety_checked.map((k) => by[k]),
  };
};
