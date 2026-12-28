// Copies the engine's data into the page, so both always say the same thing. Runs before every dev start and build.
// If the page has been moved out of this repo, the engine folder is not there and the last copies are used.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const from = new URL("../../backend/app/data/", import.meta.url);
const to = new URL("../components/bloodboard/data/", import.meta.url);

if (!existsSync(from)) {
  console.log("Engine folder not found. Keeping the copies in components/bloodboard/data.");
  process.exit(0);
}
mkdirSync(to, { recursive: true });
const read = (name) => JSON.parse(readFileSync(new URL(name, from), "utf8"));
const write = (name, data) => writeFileSync(new URL(name, to), JSON.stringify(data) + "\n");

const KEEP = ["key", "name", "short", "system", "specimen", "kind", "names"];
write("registry.json", read("registry.json").map((r) => Object.fromEntries(KEEP.map((k) => [k, r[k] ?? null]))));
write("library.json", read("library.json"));
write("samples.json", read("samples.json"));
console.log("Page data copied from the engine.");
