// Copies the articles listed on bme-ai-portfolio's Writing page into this site.
// Usage: node scripts/sync-writing.mjs [path-to-bme-ai-portfolio]
// Writes src/data/writing.json and copies referenced assets into public/writing-assets/.
import { copyFileSync, mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(process.argv[2] ?? join(root, "..", "bme-ai-portfolio"));
const { articles, projects } = await import(
  pathToFileURL(join(source, "src/data/content.js")).href
);

// Same selection and order as the source site's Writing page.
const byDate = (a, b) =>
  (b.writeupDate || b.eventDate || "").localeCompare(a.writeupDate || a.eventDate || "");
const listed = [
  ...articles.filter((a) => a.status !== "Coming soon").sort(byDate),
  ...articles.filter((a) => a.status === "Coming soon" && a.listed).sort(byDate),
];
const slugs = new Set(listed.map((a) => a.slug));

const assets = new Set();
const rewrite = (value) => {
  if (typeof value === "string") {
    return value
      .replace(/(^|["'(\s])assets\/([\w.-]+)/g, (_, pre, file) => {
        assets.add(file);
        return `${pre}/writing-assets/${file}`;
      })
      .replace(/#\/writing\/([\w-]+)/g, (match, slug) =>
        slugs.has(slug) ? `/writing/${slug}` : match
      );
  }
  if (Array.isArray(value)) return value.map(rewrite);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewrite(v)]));
  }
  return value;
};

const projectFields = [
  "slug", "name", "status", "url", "urlLabel", "repository",
  "audience", "contribution", "evidence", "nextEvidence",
];
const usedProjects = Object.fromEntries(
  listed
    .map((a) => projects.find((p) => p.slug === a.project))
    .filter(Boolean)
    .map((p) => [p.slug, Object.fromEntries(projectFields.filter((f) => p[f] != null).map((f) => [f, p[f]]))])
);

const output = rewrite({ articles: listed, projects: usedProjects });

const outDir = join(root, "public/writing-assets");
mkdirSync(outDir, { recursive: true });
for (const file of assets) {
  const from = join(source, "assets", file);
  if (!existsSync(from)) throw new Error(`Missing asset: ${from}`);
  copyFileSync(from, join(outDir, file));
}
// Remove assets no synced article uses any more.
for (const file of readdirSync(outDir)) {
  if (!assets.has(file)) rmSync(join(outDir, file));
}
writeFileSync(join(root, "src/data/writing.json"), JSON.stringify(output, null, 2) + "\n");
console.log(`Synced ${listed.length} articles, ${Object.keys(usedProjects).length} projects, ${assets.size} assets.`);
