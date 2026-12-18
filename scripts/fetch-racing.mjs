import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://api.theracingapi.com/v1";
const key = process.env.RACING_API_KEY;
const secret = process.env.RACING_API_SECRET ?? "";
if (!key) {
  console.error("RACING_API_KEY is not set");
  process.exit(1);
}

const auth = "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");

async function get(pathAndQuery) {
  const res = await fetch(`${BASE}${pathAndQuery}`, { headers: { Authorization: auth, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${pathAndQuery} -> HTTP ${res.status}`);
  return res.json();
}

const fetchedAt = new Date().toISOString();
const out = path.join(process.cwd(), "data");
await mkdir(out, { recursive: true });

const cards = {
  fetchedAt,
  today: await get("/racecards/free?day=today&region_codes=gb,ire"),
  tomorrow: await get("/racecards/free?day=tomorrow&region_codes=gb,ire"),
};
const results = { fetchedAt, today: await get("/results/today/free?region=gb,ire") };

await writeFile(path.join(out, "racecards.json"), JSON.stringify(cards, null, 2) + "\n");
await writeFile(path.join(out, "results.json"), JSON.stringify(results, null, 2) + "\n");
console.log(`wrote racecards and results at ${fetchedAt}`);
