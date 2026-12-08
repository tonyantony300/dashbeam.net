/**
 * Tells IndexNow engines (Bing, Yandex, Seznam, Naver...) which URLs changed,
 * so they recrawl them within hours instead of whenever they next visit.
 * Google doesn't use IndexNow; it reads the sitemap's lastmod instead.
 *
 * Run AFTER a production deploy, never before: the engines fetch the key file
 * and the URLs from the live site.
 *
 *   node scripts/indexnow.mjs              # URLs whose lastmod changed in the last 7 days
 *   node scripts/indexnow.mjs --days 30    # widen the window
 *   node scripts/indexnow.mjs --all        # every URL in the live sitemap
 *   node scripts/indexnow.mjs --dry-run    # print what would be sent
 *
 * The key is public by design (it's served at /<key>.txt); it only proves the
 * submitter controls the site.
 */
const SITE = "https://dashbeam.net";
const KEY = "741caa05e8d6388af5fb93121cf5df74";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const all = args.includes("--all");
const dryRun = args.includes("--dry-run");
const daysArg = args.indexOf("--days");
const days = daysArg >= 0 ? Number(args[daysArg + 1]) : 7;

const keyRes = await fetch(`${SITE}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`Key file ${SITE}/${KEY}.txt is not live yet. Deploy first.`);
  process.exit(1);
}

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
  loc: /<loc>([^<]+)<\/loc>/.exec(block)?.[1],
  lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1],
}));

const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
const urls = entries
  .filter((e) => e.loc)
  .filter((e) => all || (e.lastmod && Date.parse(e.lastmod) >= cutoff))
  .map((e) => e.loc);

if (urls.length === 0) {
  console.log(`No URLs changed in the last ${days} days. Use --all or --days N.`);
  process.exit(0);
}

console.log(`${urls.length} URL(s):\n  ${urls.join("\n  ")}`);
if (dryRun) process.exit(0);

const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: urls,
  }),
});
// 200 = accepted, 202 = accepted, key validation pending.
console.log(`IndexNow responded ${res.status} ${res.statusText}`);
if (res.status >= 300) process.exit(1);
