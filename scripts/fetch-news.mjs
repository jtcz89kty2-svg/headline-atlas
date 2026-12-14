// Collects the newest English headlines per country from the public RSS feeds of news outlets
// and writes site/headlines.json. It runs on GitHub (see .github/workflows/update-news.yml).
//
// Each country has one to three English-language outlets below. If an address stops working,
// the log of the run says which one, and you can replace it with another outlet's feed.
 
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
 
// ISO code (what the map uses) -> list of [outlet name, feed address]
export const FEEDS = {
  US: [["NPR", "https://feeds.npr.org/1001/rss.xml"], ["CBS News", "https://www.cbsnews.com/latest/rss/main"], ["ABC News", "https://abcnews.go.com/abcnews/topstories"]],
  CA: [["CBC News", "https://www.cbc.ca/webfeed/rss/rss-topstories"], ["Global News", "https://globalnews.ca/feed/"]],
  MX: [["Mexico News Daily", "https://mexiconewsdaily.com/feed/"]],
  BR: [["The Rio Times", "https://www.riotimesonline.com/feed/"]],
  AR: [["Buenos Aires Times", "https://www.batimes.com.ar/feed"]],
  CO: [["Colombia One", "https://colombiaone.com/feed/"], ["The City Paper Bogota", "https://thecitypaperbogota.com/feed/"]],
  CL: [["MercoPress", "https://en.mercopress.com/rss"]],
  PE: [["Peru Reports", "https://perureports.com/feed/"]],
  GB: [["BBC News", "https://feeds.bbci.co.uk/news/uk/rss.xml"], ["The Guardian", "https://www.theguardian.com/uk/rss"], ["Sky News", "https://feeds.skynews.com/feeds/rss/uk.xml"]],
  IE: [["RTE", "https://www.rte.ie/feeds/rss/?index=/news/"], ["TheJournal.ie", "https://www.thejournal.ie/feed/"]],
  FR: [["France 24", "https://www.france24.com/en/france/rss"], ["The Local France", "https://www.thelocal.fr/feed"], ["RFI", "https://www.rfi.fr/en/france/rss"]],
  DE: [["DW", "https://rss.dw.com/rdf/rss-en-ger"], ["The Local Germany", "https://www.thelocal.de/feed"]],
  NL: [["NL Times", "https://nltimes.nl/rss.xml"], ["DutchNews", "https://www.dutchnews.nl/feed/"]],
  BE: [["The Brussels Times", "https://www.brusselstimes.com/feed"]],
  ES: [["The Local Spain", "https://www.thelocal.es/feed"]],
  PT: [["Portugal Resident", "https://www.portugalresident.com/feed/"]],
  IT: [["ANSA", "https://www.ansa.it/english/news/english_nr_rss.xml"], ["The Local Italy", "https://www.thelocal.it/feed"]],
  CH: [["Swissinfo", "https://www.swissinfo.ch/eng/rss/top-news"], ["The Local Switzerland", "https://www.thelocal.ch/feed"]],
  AT: [["The Local Austria", "https://www.thelocal.at/feed"]],
  PL: [["Notes from Poland", "https://notesfrompoland.com/feed/"]],
  UA: [["Kyiv Independent", "https://kyivindependent.com/news-archive/rss/"], ["Ukrinform", "https://www.ukrinform.net/rss/block-lastnews"], ["Ukrainska Pravda", "https://www.pravda.com.ua/eng/rss/"]],
  SE: [["The Local Sweden", "https://www.thelocal.se/feed"]],
  NO: [["The Local Norway", "https://www.thelocal.no/feed"]],
  FI: [["Yle News", "https://feeds.yle.fi/uutiset/v1/majorHeadlines/YLE_NEWS.rss"], ["Helsinki Times", "https://www.helsinkitimes.fi/?format=feed&type=rss"]],
  DK: [["The Local Denmark", "https://www.thelocal.dk/feed"]],
  GR: [["Greek Reporter", "https://greekreporter.com/feed/"], ["To Vima", "https://www.tovima.com/feed/"]],
  TR: [["Daily Sabah", "https://www.dailysabah.com/rssFeed/turkey"], ["Hurriyet Daily News", "https://www.hurriyetdailynews.com/rss"]],
  RU: [["The Moscow Times", "https://www.themoscowtimes.com/rss/news"], ["TASS", "https://tass.com/rss/v2.xml"]],
  IL: [["The Times of Israel", "https://www.timesofisrael.com/feed/"], ["The Jerusalem Post", "https://www.jpost.com/rss/rssfeedsfrontpage.aspx"]],
  SA: [["Arab News", "https://www.arabnews.com/rss.xml"], ["Saudi Gazette", "https://saudigazette.com.sa/rss"]],
  AE: [["The National", "https://www.thenationalnews.com/arc/outboundfeeds/rss/?outputType=xml"], ["Khaleej Times", "https://www.khaleejtimes.com/rss"]],
  IR: [["Tehran Times", "https://www.tehrantimes.com/rss"]],
  EG: [["Egypt Independent", "https://egyptindependent.com/feed/"]],
  MA: [["Morocco World News", "https://www.moroccoworldnews.com/feed"], ["Hespress English", "https://en.hespress.com/feed"]],
  NG: [["Punch", "https://punchng.com/feed/"], ["Vanguard", "https://www.vanguardngr.com/feed/"], ["Premium Times", "https://www.premiumtimesng.com/feed"]],
  ET: [["Addis Standard", "https://addisstandard.com/feed/"]],
  KE: [["Capital FM", "https://www.capitalfm.co.ke/news/feed/"], ["Kenyans.co.ke", "https://www.kenyans.co.ke/feeds/news"]],
  ZA: [["News24", "https://feeds.news24.com/articles/news24/TopStories/rss"], ["Daily Maverick", "https://www.dailymaverick.co.za/dmrss/"], ["IOL", "https://www.iol.co.za/rss"]],
  IN: [["The Times of India", "https://timesofindia.indiatimes.com/rssfeedstopstories.cms"], ["The Hindu", "https://www.thehindu.com/news/national/feeder/default.rss"], ["NDTV", "https://feeds.feedburner.com/ndtvnews-top-stories"]],
  PK: [["Dawn", "https://www.dawn.com/feeds/home"], ["The Express Tribune", "https://tribune.com.pk/feed/home"]],
  CN: [["China Daily", "https://www.chinadaily.com.cn/rss/china_rss.xml"], ["South China Morning Post", "https://www.scmp.com/rss/4/feed"]],
  JP: [["The Japan Times", "https://www.japantimes.co.jp/feed/"], ["NHK World", "https://www3.nhk.or.jp/nhkworld/en/news/feeds/"]],
  KR: [["Yonhap", "https://en.yna.co.kr/RSS/news.xml"], ["The Korea Herald", "http://www.koreaherald.com/common/rss_xml.php?ct=102"], ["Korea JoongAng Daily", "https://koreajoongangdaily.joins.com/xmls/joins"]],
  TH: [["Bangkok Post", "https://www.bangkokpost.com/rss/data/topstories.xml"], ["Thai PBS World", "https://www.thaipbsworld.com/feed/"]],
  VN: [["VnExpress International", "https://e.vnexpress.net/rss/news.rss"], ["Tuoi Tre News", "https://tuoitrenews.vn/rss/home.rss"]],
  PH: [["Philippine Daily Inquirer", "https://newsinfo.inquirer.net/feed"], ["Rappler", "https://www.rappler.com/feed/"], ["The Philippine Star", "https://www.philstar.com/rss/headlines"]],
  ID: [["Antara", "https://en.antaranews.com/rss/news.xml"], ["Jakarta Globe", "https://jakartaglobe.id/feed"]],
  SG: [["The Straits Times", "https://www.straitstimes.com/news/singapore/rss.xml"], ["CNA", "https://www.channelnewsasia.com/rssfeeds/8395986"]],
  AU: [["ABC News Australia", "https://www.abc.net.au/news/feed/51120/rss.xml"], ["The Sydney Morning Herald", "https://www.smh.com.au/rss/feed.xml"], ["The Guardian Australia", "https://www.theguardian.com/australia-news/rss"]],
  NZ: [["RNZ", "https://www.rnz.co.nz/rss/national.xml"], ["NZ Herald", "https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/nz/?outputType=xml"], ["Stuff", "https://www.stuff.co.nz/rss"]],
};
 
const FEED_TIMEOUT_MS = 20000;   // give up on one feed after this long
const SIMULTANEOUS = 6;          // feeds fetched at the same time
const PER_COUNTRY = 12;          // stories kept per country
const MAX_AGE_HOURS = 48;        // older stories are dropped
const CREDIT = "Headlines come from the public news feeds of each outlet. Tap a story to read it on the outlet's own site.";
const USER_AGENT = "Mozilla/5.0 (compatible; HeadlineAtlas/1.0; personal news map)";
 
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
 
/* ---------- Reading a feed ---------- */
 
function decode(text) {
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => safeChar(parseInt(h, 16), m))
    .replace(/&#(\d+);/g, (m, d) => safeChar(parseInt(d, 10), m))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}
function safeChar(code, fallback) {
  try { return String.fromCodePoint(code); } catch (e) { return fallback; }
}
function clean(text) {
  return decode(text).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function tag(block, name) {
  const m = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i").exec(block);
  return m ? m[1] : "";
}
function linkOf(block) {
  const plain = clean(tag(block, "link"));
  if (/^https?:\/\//i.test(plain)) return plain;
  // Atom style: <link rel="alternate" href="..."/>
  const links = block.match(/<link\b[^>]*>/gi) || [];
  for (const l of links) {
    const rel = /rel\s*=\s*["']([^"']*)["']/i.exec(l);
    const href = /href\s*=\s*["']([^"']*)["']/i.exec(l);
    if (href && (!rel || rel[1] === "alternate")) return decode(href[1]).trim();
  }
  const guid = clean(tag(block, "guid"));
  return /^https?:\/\//i.test(guid) ? guid : "";
}
 
// Turns the text of an RSS or Atom feed into a list of { title, url, publishedAt }.
export function parseFeed(xml) {
  const blocks = String(xml).match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  const now = Date.now();
  const out = [];
  for (const b of blocks) {
    const title = clean(tag(b, "title"));
    const url = linkOf(b);
    if (!title || !/^https?:\/\//i.test(url)) continue;
    const raw = clean(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date"));
    let t = Date.parse(raw);
    if (Number.isNaN(t)) t = now;
    if (t > now + 3600 * 1000) t = now; // a date far in the future is a mistake
    out.push({ title: title.slice(0, 200), url, publishedAt: new Date(t).toISOString() });
  }
  return out;
}
 
async function fetchFeed(name, url) {
  for (let attempt = 1; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        redirect: "follow",
        headers: { "user-agent": USER_AGENT, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
      });
      if (!res.ok) throw Object.assign(new Error("status " + res.status), { final: res.status >= 400 && res.status < 500 });
      const text = await res.text();
      const items = parseFeed(text);
      if (items.length === 0) throw Object.assign(new Error("no stories found in the feed"), { final: true });
      return items.map((i) => ({ ...i, source: name }));
    } catch (e) {
      const cause = e && e.cause ? String(e.cause.code || e.cause.message || "") : "";
      const reason = e && e.name === "AbortError" ? "took too long" : (e.message || "failed") + (cause ? " (" + cause + ")" : "");
      if (e.final || attempt >= 2) throw new Error(reason);
      await sleep(3000);
    } finally {
      clearTimeout(timer);
    }
  }
}
 
/* ---------- Combining ---------- */
 
async function runPool(jobs, size) {
  let next = 0;
  const workers = Array.from({ length: Math.min(size, jobs.length) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      await job();
    }
  });
  await Promise.all(workers);
}
 
async function loadPrevious(url) {
  if (!url) return {};
  try {
    const res = await fetch(url, { headers: { "user-agent": USER_AGENT } });
    if (!res.ok) return {};
    const json = JSON.parse(await res.text());
    return json && typeof json.countries === "object" && json.countries ? json.countries : {};
  } catch (e) {
    return {};
  }
}
 
function dropOld(countries) {
  const cutoff = Date.now() - MAX_AGE_HOURS * 3600 * 1000;
  const out = {};
  for (const [code, list] of Object.entries(countries)) {
    if (!FEEDS[code] || !Array.isArray(list)) continue;
    const fresh = list.filter((a) => a && a.title && a.url && Date.parse(a.publishedAt) >= cutoff);
    if (fresh.length) out[code] = fresh;
  }
  return out;
}
 
// Which country is a story really about? Look for country names in the headline, whatever outlet published it.
const NAMES = {
  US: ["United States", "America", "American", "Americans", "Trump", "White House", "Pentagon", "Congress", "Washington DC"],
  CA: ["Canada", "Canadian", "Ottawa", "Toronto"], MX: ["Mexico", "Mexican"], BR: ["Brazil", "Brazilian"], AR: ["Argentina", "Argentine", "Argentinian"],
  CO: ["Colombia", "Colombian"], CL: ["Chile", "Chilean"], PE: ["Peru", "Peruvian"],
  GB: ["Britain", "British", "England", "Scotland", "Scottish", "Wales", "Welsh", "Downing Street", "Westminster", "Northern Ireland"],
  IE: ["Ireland", "Irish", "Dublin", "Dail", "Taoiseach"], FR: ["France", "French", "Macron", "Elysee"], DE: ["Germany", "German", "Germans", "Berlin", "Bundestag"],
  NL: ["Netherlands", "Dutch", "Amsterdam", "The Hague"], BE: ["Belgium", "Belgian"], ES: ["Spain", "Spanish", "Madrid"], PT: ["Portugal", "Portuguese", "Lisbon"],
  IT: ["Italy", "Italian", "Italians"], CH: ["Switzerland", "Swiss"], AT: ["Austria", "Austrian", "Vienna"], PL: ["Poland", "Polish", "Warsaw"],
  UA: ["Ukraine", "Ukrainian", "Ukrainians", "Kyiv", "Kiev", "Zelensky", "Zelenskyy"], SE: ["Sweden", "Swedish", "Stockholm"], NO: ["Norway", "Norwegian", "Oslo"],
  FI: ["Finland", "Finnish", "Helsinki"], DK: ["Denmark", "Danish", "Copenhagen"], GR: ["Greece", "Greek", "Athens"], TR: ["Turkey", "Turkish", "Turkiye", "Ankara", "Istanbul"],
  RU: ["Russia", "Russian", "Russians", "Moscow", "Kremlin", "Putin"], IL: ["Israel", "Israeli", "Israelis", "Tel Aviv", "Jerusalem", "Netanyahu"],
  SA: ["Saudi", "Saudi Arabia", "Riyadh"], AE: ["Emirates", "Dubai", "Abu Dhabi", "UAE"], IR: ["Iran", "Iranian", "Iranians", "Tehran"],
  EG: ["Egypt", "Egyptian", "Cairo"], MA: ["Morocco", "Moroccan", "Rabat"], NG: ["Nigeria", "Nigerian", "Lagos", "Abuja"], ET: ["Ethiopia", "Ethiopian", "Addis Ababa"],
  KE: ["Kenya", "Kenyan", "Nairobi"], ZA: ["South Africa", "South African", "Johannesburg", "Pretoria", "Cape Town"], IN: ["India", "Indian", "Indians", "Delhi", "Mumbai", "Modi"],
  PK: ["Pakistan", "Pakistani", "Islamabad", "Karachi"], CN: ["China", "Chinese", "Beijing", "Shanghai", "Xi Jinping"], JP: ["Japan", "Japanese", "Tokyo"],
  KR: ["South Korea", "South Korean", "Seoul"], TH: ["Thailand", "Thai", "Bangkok"], VN: ["Vietnam", "Vietnamese", "Hanoi"], PH: ["Philippines", "Philippine", "Filipino", "Manila"],
  ID: ["Indonesia", "Indonesian", "Jakarta"], SG: ["Singapore", "Singaporean"], AU: ["Australia", "Australian", "Australians", "Sydney", "Melbourne", "Canberra"],
  NZ: ["New Zealand", "Kiwi", "Auckland", "Wellington"]
};
const CASE_SENSITIVE = { US: ["US", "U.S.", "USA"], GB: ["UK", "U.K."] };
const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS = Object.entries(NAMES).map(([code, words]) => {
  const re = new RegExp("(^|[^A-Za-z])(" + words.map(escapeRe).join("|") + ")(?![A-Za-z])", "i");
  const sens = (CASE_SENSITIVE[code] || []);
  const re2 = sens.length ? new RegExp("(^|[^A-Za-z])(" + sens.map(escapeRe).join("|") + ")(?![A-Za-z])") : null;
  return { code, re, re2 };
});
// Returns the country the headline is about. A story stays with its own outlet's country if that country is named
// in it (or if no covered country is named); otherwise it moves to the first country named.
export function countryOf(title, origin) {
  const hits = [];
  for (const m of MATCHERS) {
    const a = m.re.exec(title), b = m.re2 ? m.re2.exec(title) : null;
    const pos = [a ? a.index : Infinity, b ? b.index : Infinity].reduce((x, y) => Math.min(x, y));
    if (pos !== Infinity) hits.push({ code: m.code, pos });
  }
  if (!hits.length || hits.some((h) => h.code === origin)) return origin;
  hits.sort((x, y) => x.pos - y.pos);
  return hits[0].code;
}
 
export async function main(options = {}) {
  const outDir = options.outDir || process.env.OUT_DIR || "site";
  const previousUrl = options.previousUrl !== undefined ? options.previousUrl : process.env.PREVIOUS_URL;
 
  const previous = dropOld(await loadPrevious(previousUrl));
  console.log("Stories carried over from the last run: " + Object.keys(previous).length + " countries");
 
  const codes = Object.keys(FEEDS);
  const fetched = {}; // code -> list of stories from this run
  const notes = {};   // code -> lines for the log
  const failures = {}; // code -> list of "outlet: reason"
  codes.forEach((c) => { fetched[c] = []; notes[c] = []; failures[c] = []; });
 
  const jobs = [];
  for (const code of codes) {
    for (const [name, url] of FEEDS[code]) {
      jobs.push(async () => {
        try {
          const items = await fetchFeed(name, url);
          fetched[code].push(...items);
          notes[code].push(name + " " + items.length);
        } catch (e) {
          failures[code].push(name + ": " + e.message);
        }
      });
    }
  }
  await runPool(jobs, SIMULTANEOUS);
 
  // Put every story under the country it is about, not the country of the outlet that published it.
  const routed = {};
  codes.forEach((c) => { routed[c] = []; });
  let moved = 0;
  for (const code of codes) {
    for (const a of fetched[code]) {
      const target = countryOf(a.title, code);
      if (target !== code) moved++;
      routed[routed[target] ? target : code].push(a);
    }
  }
  console.log("Stories filed under the country they are about: " + moved + " moved");
 
  // Keep stories from earlier runs too, so a story stays on the site until it is MAX_AGE_HOURS old.
  const fresh = {};
  codes.forEach((c) => { fresh[c] = routed[c].length; });
  for (const code of codes) {
    if (previous[code]) routed[code].push(...previous[code]);
  }
 
  const countries = {};
  const problems = {};
  const cutoff = Date.now() - MAX_AGE_HOURS * 3600 * 1000;
  for (const code of codes) {
    const seen = new Set();
    const list = routed[code]
      .filter((a) => Date.parse(a.publishedAt) >= cutoff)
      .sort((x, y) => Date.parse(y.publishedAt) - Date.parse(x.publishedAt))
      .filter((a) => {
        const key = a.title.toLowerCase().slice(0, 60);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, PER_COUNTRY);
 
    if (list.length) {
      countries[code] = list;
      console.log(code + ": " + list.length + " stories, " + fresh[code] + " new this run (" + notes[code].join(", ") + ")");
      if (!fresh[code]) problems[code] = failures[code].join("; ") || "no new stories this run";
    } else {
      problems[code] = failures[code].join("; ") || "no recent stories";
      console.log(code + ": none (" + problems[code] + ")");
    }
    if (list.length && failures[code].length) console.log("    some feeds failed: " + failures[code].join("; "));
  }
 
  const count = Object.keys(countries).length;
  await mkdir(outDir, { recursive: true });
  await writeFile(
    outDir + "/headlines.json",
    JSON.stringify({ updatedAt: new Date().toISOString(), credit: CREDIT, countries, problems })
  );
  console.log("Done. " + count + " of " + codes.length + " countries have stories.");
  return { count, problems };
}
 
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { count } = await main();
  if (count === 0) {
    console.error("No stories at all. Failing on purpose so you see a red mark in the Actions tab.");
    process.exit(1);
  }
}
 
