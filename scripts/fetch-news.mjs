// Collects the newest headlines per country from GDELT and writes site/headlines.json.
// It runs on GitHub (see .github/workflows/update-news.yml) and is built to be patient:
// GDELT only allows one request every 5 seconds and is sometimes slow.
 
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
 
// ISO code (what the map uses) -> [GDELT two-letter code, country name without spaces].
// The second one is only tried for a country that has never returned any stories.
export const COUNTRIES = {
  US: ["US", "unitedstates"], CA: ["CA", "canada"], MX: ["MX", "mexico"], BR: ["BR", "brazil"],
  AR: ["AR", "argentina"], CO: ["CO", "colombia"], CL: ["CI", "chile"], PE: ["PE", "peru"],
  GB: ["UK", "unitedkingdom"], IE: ["EI", "ireland"], FR: ["FR", "france"], DE: ["GM", "germany"],
  NL: ["NL", "netherlands"], BE: ["BE", "belgium"], ES: ["SP", "spain"], PT: ["PO", "portugal"],
  IT: ["IT", "italy"], CH: ["SZ", "switzerland"], AT: ["AU", "austria"], PL: ["PL", "poland"],
  UA: ["UP", "ukraine"], SE: ["SW", "sweden"], NO: ["NO", "norway"], FI: ["FI", "finland"],
  DK: ["DA", "denmark"], GR: ["GR", "greece"], TR: ["TU", "turkey"], RU: ["RS", "russia"],
  IL: ["IS", "israel"], SA: ["SA", "saudiarabia"], AE: ["AE", "unitedarabemirates"], IR: ["IR", "iran"],
  EG: ["EG", "egypt"], MA: ["MO", "morocco"], NG: ["NI", "nigeria"], ET: ["ET", "ethiopia"],
  KE: ["KE", "kenya"], ZA: ["SF", "southafrica"], IN: ["IN", "india"], PK: ["PK", "pakistan"],
  CN: ["CH", "china"], JP: ["JA", "japan"], KR: ["KS", "southkorea"], TH: ["TH", "thailand"],
  VN: ["VM", "vietnam"], PH: ["RP", "philippines"], ID: ["ID", "indonesia"], SG: ["SN", "singapore"],
  AU: ["AS", "australia"], NZ: ["NZ", "newzealand"],
};
 
const GDELT_URL = "https://api.gdeltproject.org/api/v2/doc/doc";
const GAP_MS = 6000;                 // pause between countries (GDELT asks for 5 seconds)
const RETRY_WAIT_MS = 12000;         // wait before trying again after "slow down" (429)
const NET_WAIT_MS = 20000;           // wait before trying again after a dropped connection
const MAX_TRIES = 4;                 // first try plus three retries
const FETCH_TIMEOUT_MS = 60000;      // give up on one answer after this long
const RUN_LIMIT_MS = 35 * 60 * 1000; // stop the whole run after 35 minutes
const MAX_REFUSED_IN_A_ROW = 5;      // stop early if GDELT keeps refusing
const PER_COUNTRY = 6;               // stories kept per country
const MAX_AGE_HOURS = 48;            // older stories are dropped
 
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
 
async function fetchText(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const text = await res.text();
    return { status: res.status, ok: res.ok, text };
  } catch (e) {
    const cause = e && e.cause ? String(e.cause.code || e.cause.message || e.cause) : "";
    const err = new Error(
      e && e.name === "AbortError"
        ? "GDELT took too long to answer"
        : "Could not reach the server" + (cause ? " (" + cause + ")" : "")
    );
    err.network = true;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
 
// GDELT dates look like 20261212T143000Z
function parseSeenDate(s) {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(String(s || ""));
  if (m) {
    const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
    if (!Number.isNaN(Date.parse(iso))) return iso;
  }
  return new Date().toISOString();
}
 
async function queryGdelt(value) {
  const params = new URLSearchParams({
    query: "sourcecountry:" + value + " sourcelang:english",
    mode: "artlist",
    maxrecords: "40",
    format: "json",
    sort: "datedesc",
    timespan: "12h",
  });
  const { status, ok, text } = await fetchText(GDELT_URL + "?" + params.toString(), FETCH_TIMEOUT_MS);
  const said = text.slice(0, 100).replace(/\s+/g, " ").trim();
  if (status === 429) {
    const e = new Error("GDELT said slow down (429): " + said);
    e.rateLimited = true;
    throw e;
  }
  if (!ok) throw new Error("GDELT answered with status " + status + ": " + said);
  if (!text.trim()) return [];
 
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error("GDELT said: " + said);
  }
 
  const seen = new Set();
  const out = [];
  for (const a of parsed.articles || []) {
    const title = String(a.title || "").replace(/\s+/g, " ").trim();
    const link = String(a.url || "");
    if (!title || !/^https?:\/\//i.test(link)) continue;
    if (a.language && String(a.language).toLowerCase() !== "english") continue; // English only
    const key = title.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue; // skip near-duplicate headlines
    seen.add(key);
    out.push({
      title: title.slice(0, 200),
      source: String(a.domain || "").slice(0, 80),
      url: link,
      publishedAt: parseSeenDate(a.seendate),
      language: "English",
    });
    if (out.length >= PER_COUNTRY) break;
  }
  return out;
}
 
async function queryWithRetry(value) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await queryGdelt(value);
    } catch (err) {
      if (!(err.rateLimited || err.network) || attempt >= MAX_TRIES) throw err;
      await sleep(err.network ? NET_WAIT_MS : RETRY_WAIT_MS);
    }
  }
}
 
async function fetchCountry(code, hadData) {
  const variants = COUNTRIES[code];
  let problem = "no stories found";
  for (let v = 0; v < variants.length; v++) {
    if (v > 0) await sleep(GAP_MS);
    try {
      const articles = await queryWithRetry(variants[v]);
      if (articles.length) return { articles };
      problem = "no stories for " + variants[v];
    } catch (err) {
      problem = String(err.message || err).slice(0, 200);
      return { problem, rateLimited: Boolean(err.rateLimited || err.network) };
    }
    if (hadData) break; // it worked before, so do not try the other spelling
  }
  return { problem };
}
 
// Loads the headlines of the previous run from the live site, so a country that fails
// this time keeps showing its older stories instead of disappearing.
async function loadPrevious(url) {
  if (!url) return {};
  try {
    const { ok, text } = await fetchText(url, 20000);
    if (!ok) return {};
    const json = JSON.parse(text);
    return json && typeof json.countries === "object" && json.countries ? json.countries : {};
  } catch (e) {
    return {};
  }
}
 
function dropOld(countries) {
  const cutoff = Date.now() - MAX_AGE_HOURS * 3600 * 1000;
  const out = {};
  for (const [code, list] of Object.entries(countries)) {
    if (!COUNTRIES[code] || !Array.isArray(list)) continue;
    // Older saved stories without the English mark (from before this filter) are dropped.
    const fresh = list.filter((a) => a && a.language === "English" && Date.parse(a.publishedAt) >= cutoff);
    if (fresh.length) out[code] = fresh;
  }
  return out;
}
 
// Asks GDELT two simple questions at the start and prints what happened, so the log
// shows whether GDELT answers at all from this computer and how long it takes.
async function probe() {
  const tests = [
    ["English, US", "sourcecountry:US sourcelang:english"],
    ["Any language, NL", "sourcecountry:NL"],
  ];
  for (const [label, query] of tests) {
    const params = new URLSearchParams({ query, mode: "artlist", maxrecords: "3", format: "json", sort: "datedesc", timespan: "12h" });
    const t0 = Date.now();
    try {
      const r = await fetchText(GDELT_URL + "?" + params.toString(), FETCH_TIMEOUT_MS);
      console.log("TEST " + label + ": status " + r.status + " after " + Math.round((Date.now() - t0) / 1000) + "s, answer starts: " + r.text.slice(0, 90).replace(/\s+/g, " "));
    } catch (e) {
      console.log("TEST " + label + ": " + e.message + " after " + Math.round((Date.now() - t0) / 1000) + "s");
    }
    await sleep(GAP_MS);
  }
}
 
export async function main(options = {}) {
  const outDir = options.outDir || process.env.OUT_DIR || "site";
  const previousUrl = options.previousUrl !== undefined ? options.previousUrl : process.env.PREVIOUS_URL;
  const started = Date.now();
 
  if (options.probe) await probe();
 
  const countries = dropOld(await loadPrevious(previousUrl));
  console.log("Stories carried over from the last run: " + Object.keys(countries).length + " countries");
 
  const problems = {};
  let refusedInARow = 0;
  let tried = 0;
 
  for (const code of Object.keys(COUNTRIES)) {
    if (Date.now() - started > RUN_LIMIT_MS) {
      console.log("Time limit reached. Keeping what we have.");
      break;
    }
    if (tried > 0) await sleep(GAP_MS);
    tried++;
 
    const result = await fetchCountry(code, Boolean(countries[code]));
    if (result.articles) {
      countries[code] = result.articles;
      refusedInARow = 0;
      console.log(code + ": " + result.articles.length + " stories");
    } else {
      problems[code] = result.problem;
      console.log(code + ": none (" + result.problem + ")");
      refusedInARow = result.rateLimited ? refusedInARow + 1 : 0;
      if (refusedInARow >= MAX_REFUSED_IN_A_ROW) {
        console.log("GDELT keeps saying slow down. Stopping this run early.");
        break;
      }
    }
  }
 
  const final = dropOld(countries);
  const count = Object.keys(final).length;
  await mkdir(outDir, { recursive: true });
  await writeFile(
    outDir + "/headlines.json",
    JSON.stringify({ updatedAt: new Date().toISOString(), countries: final, problems })
  );
  console.log("Done. " + count + " of " + Object.keys(COUNTRIES).length + " countries have stories.");
  return { count, problems };
}
 
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { count } = await main({ probe: true });
  if (count === 0) {
    console.error("No stories at all. Failing on purpose so you see a red mark in the Actions tab.");
    process.exit(1);
  }
}
 
